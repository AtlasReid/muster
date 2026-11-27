(() => {
  'use strict';

  const ranks = window.ARMY_RANKS;
  const byId = new Map(ranks.map(rank => [rank.id, rank]));
  const titles = window.ArmyTitles.items;
  const titleById = new Map(titles.map(item => [item.id, item]));
  const engine = window.RankPractice;
  const groups = ['Soldier', 'Officer', 'All'];
  const unitNames = [...window.ArmyTitles.scopes].sort();
  const defaultScope = JSON.stringify(['Royal Artillery']);
  const storageKeys = { badges: 'atlas-reid.rank-practice.v1', names: 'atlas-reid.rank-practice.names.v1' };
  const modeKey = 'atlas-reid.rank-practice.mode';
  const studyPrefix = 'atlas-reid.rank-practice.study.';
  const resetKey = 'atlas-reid.rank-practice.lastReset';
  const $ = id => document.getElementById(id);
  const resetDialog = $('reset-dialog');
  const resetNotice = $('reset-notice');
  const icon = (name, extra = '') => `<svg class="icon ${extra}" aria-hidden="true"><use href="#${name}"/></svg>`;
  const patch = id => `<span class="patch" aria-hidden="true">${window.rankInsignia(id)}</span>`;
  const belongs = (rank, group) => group === 'All' || rank.group === group;
  let storageAvailable = true;
  let mode = initialMode();
  let data = readProgress(mode);
  const progressByMode = { [mode]: data };
  let group = data.group;
  let view = 'practice';
  let filter = 'All';
  let clueOpen = false;
  let studyId = null;
  let returnFocus = null;
  const studyPositions = new Map();
  let revealed = true;

  function initialMode() {
    const requested = new URLSearchParams(location.search).get('mode');
    if (requested === 'badges' || requested === 'names') return requested;
    try { return localStorage.getItem(modeKey) === 'names' ? 'names' : 'badges'; }
    catch { return 'badges'; }
  }

  function rememberMode() {
    try { localStorage.setItem(modeKey, mode); }
    catch { storageAvailable = false; }
  }

  function scopeKey(units) {
    return units.length === unitNames.length ? 'all' : JSON.stringify(units);
  }

  function unitsForScope(key) {
    if (key === 'all') return [...unitNames];
    if (typeof key !== 'string') return null;
    let units;
    try { units = JSON.parse(key); } catch { return null; }
    if (!Array.isArray(units)) return null;
    const valid = unitNames.filter(unit => units.includes(unit));
    return valid.length && scopeKey(valid) === key ? valid : null;
  }

  function namesProgress() {
    return progressByMode.names ??= readProgress('names');
  }

  function selectedUnits() {
    return unitsForScope(namesProgress().scope);
  }

  function titlesInUnits(units) {
    return titles.filter(item => units.includes(window.ArmyTitles.scopeOf(item)));
  }

  function scopedTitles() {
    return titlesInUnits(selectedUnits());
  }

  function titleDecks(items) {
    const levels = new Set(items.map(item => item.rankId));
    return ['Names', ...ranks.filter(rank => levels.has(rank.id)).map(rank => rank.id)];
  }

  function scopeRecord(progress) {
    return progress.scopes[progress.scope] ??= { group: 'Names', sessions: {} };
  }

  function setUnits(units) {
    const valid = Array.isArray(units) ? unitNames.filter(unit => units.includes(unit)) : [];
    if (!valid.length) return false;
    const progress = namesProgress();
    const key = scopeKey(valid);
    if (progress.scope === key) return false;
    scopeRecord(progress).group = progress.group;
    const previousFocus = progress.group;
    progress.scope = key;
    progress.group = progress.scopes[key]?.group ??
      (titleDecks(titlesInUnits(valid)).includes(previousFocus) ? previousFocus : 'Names');
    if (mode === 'names') {
      group = progress.group;
      clueOpen = false;
    }
    save('names');
    return true;
  }

  function sessionBank() {
    return mode === 'names' ? scopeRecord(data).sessions : data.sessions;
  }

  function currentSession() {
    return sessionBank()[group];
  }

  function switchMode(next) {
    if (next === mode || (next !== 'names' && next !== 'badges')) return;
    mode = next;
    data = progressByMode[mode] ??= readProgress(mode);
    group = data.group;
    clueOpen = false;
    rememberMode();
    revealed = true;
    showView(view);
    announce(mode === 'names' ? 'Regimental names selected.' : 'Insignia selected.');
  }

  function validSession(session, deck, names, inScope) {
    const items = names ? titleById : byId;
    const questions = session?.questions;
    if (!Array.isArray(questions) || !questions.length || questions.length > 6 ||
        !Number.isInteger(session.index) || session.index < 0 || session.index > questions.length ||
        !Array.isArray(session.answers) || session.answers.length < session.index ||
        session.answers.length > Math.min(questions.length, session.index + 1)) return false;
    return questions.every((question, i) => {
      const rank = items.get(question?.id);
      if (!rank || !Array.isArray(question.choices)) return false;
      const count = question.choices.length;
      return (names ? inScope.has(rank.id) && (deck === 'Names' || rank.rankId === deck) : belongs(rank, deck)) &&
        count >= (names ? 2 : 4) && count <= 4 && new Set(question.choices).size === count &&
        question.choices.includes(rank.id) && question.choices.every(id => items.has(id)) &&
        (!names || new Set(question.choices.map(id => items.get(id).title)).size === count) &&
        (i >= session.answers.length || question.choices.includes(session.answers[i]));
    });
  }

  function readScope(record, units) {
    const items = titlesInUnits(units);
    const ids = new Set(items.map(item => item.id));
    const decks = titleDecks(items);
    const group = decks.includes(record?.group) ? record.group : 'Names';
    const sessions = {};
    for (const deck of decks) {
      const session = record?.sessions?.[deck];
      if (validSession(session, deck, true, ids)) sessions[deck] = session;
    }
    return { group, sessions };
  }

  function readProgress(forMode) {
    const names = forMode === 'names';
    const clean = names ? { group: 'Names', scope: defaultScope, scopes: {}, stats: {} }
      : { group: 'Soldier', stats: {}, sessions: {} };
    let raw;
    try { raw = localStorage.getItem(storageKeys[forMode]); } catch { storageAvailable = false; return clean; }
    if (!raw) return clean;
    let saved;
    try { saved = JSON.parse(raw); } catch { return clean; }
    if (!saved || typeof saved !== 'object') return clean;
    for (const rank of names ? titles : ranks) {
      const stat = saved.stats?.[rank.id];
      if (stat && Number.isSafeInteger(stat.attempts) && stat.attempts > 0 &&
          Number.isSafeInteger(stat.correct) && stat.correct >= 0 && stat.correct <= stat.attempts) {
        clean.stats[rank.id] = stat;
      }
    }
    if (names) {
      if (saved.scopes && typeof saved.scopes === 'object') {
        for (const [key, record] of Object.entries(saved.scopes)) {
          const units = unitsForScope(key);
          if (units) clean.scopes[key] = readScope(record, units);
        }
        if (unitsForScope(saved.scope)) clean.scope = saved.scope;
        clean.group = clean.scopes[clean.scope]?.group ?? 'Names';
      } else if (saved.sessions) {
        // Old names rounds drew from the entire catalogue.
        clean.scopes.all = readScope(saved, unitNames);
      }
    } else {
      if (groups.includes(saved.group)) clean.group = saved.group;
      for (const deck of groups) {
        if (validSession(saved.sessions?.[deck], deck, false)) clean.sessions[deck] = saved.sessions[deck];
      }
    }
    return clean;
  }

  function save(forMode = mode) {
    const progress = progressByMode[forMode];
    if (forMode === 'names') scopeRecord(progress).group = progress.group;
    try {
      localStorage.setItem(storageKeys[forMode], JSON.stringify(progress));
    } catch { storageAvailable = false; }
    if (!storageAvailable) $('storage-status').innerHTML = icon('device') + 'Progress available for this visit';
  }

  function newSession(review = false, persist = true) {
    const questions = mode === 'names' ? engine.createTitleRound(titles, data.stats, {
      scopedItems: scopedTitles(), reviewOnly: review, rankId: group === 'Names' ? null : group
    })
      : engine.createRound(ranks, group, data.stats, { reviewOnly: review });
    if (!questions.length) return;
    sessionBank()[group] = { questions, answers: [], index: 0, review };
    clueOpen = false;
    if (persist) save();
  }

  function resetProgress(persist) {
    const badges = progressByMode.badges ??= readProgress('badges');
    badges.stats = {};
    badges.sessions = {};
    const names = namesProgress();
    names.stats = {};
    for (const scope of Object.values(names.scopes)) scope.sessions = {};
    studyPositions.clear();
    clueOpen = false;
    revealed = true;

    if (persist) {
      try {
        for (const key of Object.keys(localStorage)) {
          if (key.startsWith(studyPrefix)) localStorage.removeItem(key);
        }
      } catch { storageAvailable = false; }
      save('badges');
      save('names');
    }
    if (view === 'practice') newSession(false, persist);
    showView(view);
    resetNotice.textContent = 'Rank Recall progress reset.';
  }

  function specimen(rank) {
    return `<div class="specimen" role="img" aria-label="${rank.group} rank slide. ${rank.badge}">
      ${['nw','ne','sw','se'].map(corner => `<svg class="cross ${corner}" aria-hidden="true"><use href="#registration"/></svg>`).join('')}
      <span class="specimen-kind">${rank.group} insignia</span><svg class="specimen-ticks" aria-hidden="true"><use href="#scale-ticks"/></svg>${patch(rank.id)}</div>`;
  }

  function announce(message) { $('announce').textContent = message; }
  function reviewQueue() {
    const pool = mode === 'names' ? scopedTitles().filter(item => group === 'Names' || item.rankId === group)
      : ranks.filter(rank => belongs(rank, group));
    return pool.filter(item => engine.needsReview(data.stats, item.id));
  }

  function renderDeckSelector() {
    const names = mode === 'names';
    $('deck-control').querySelector('.kicker').textContent = names ? 'Rank focus' : 'Practice set';
    const options = names ? titleDecks(scopedTitles()).map(deck => [deck, deck === 'Names' ? 'Mixed ranks' : byId.get(deck).name])
      : groups.map(deck => [deck, deck === 'All' ? 'All ranks' : deck + ' ranks']);
    $('deck').innerHTML = options.map(([value, label]) => `<option value="${value}">${label}</option>`).join('');
    $('deck').value = group;
  }

  function showView(next) {
    const changed = view !== next;
    view = next;
    const names = mode === 'names';
    const practice = view === 'practice';
    const studying = view === 'study';
    const library = view === 'library';
    $('practice-view').hidden = !practice;
    $('study-view').hidden = !studying;
    $('library-view').hidden = !library;
    $('deck-control').hidden = library;
    $('scope-control').hidden = !names;
    if (!library) renderDeckSelector();
    if (names) scopePicker.refresh();
    document.querySelectorAll('[data-mode]').forEach(button =>
      button.setAttribute('aria-pressed', String(button.dataset.mode === mode)));
    document.querySelectorAll('nav [data-view]').forEach(button => {
      if (button.dataset.view === view) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    });
    const pageTitle = { practice: 'Rank Recall', study: 'Rank study', library: 'Rank library' }[view];
    $('page-title').textContent = pageTitle;
    document.title = practice ? 'Rank Recall · Muster · Atlas Reid' : `${pageTitle} · Rank Recall · Muster · Atlas Reid`;
    const subtitles = names ? {
      practice: 'Identify the titles used by your selected regiments and corps.',
      study: 'Learn each regimental title and its equivalent Army rank.',
      library: 'Browse regimental names by unit and standard rank.'
    } : {
      practice: 'Learn British Army insignia, then put a name to each rank.',
      study: 'Work through the badges in rank order, at your own pace.',
      library: 'Select a rank to study its badge, memory cue and regimental titles.'
    };
    $('subtitle').textContent = subtitles[view];
    document.querySelector('.library-promo p').textContent = names
      ? 'Look up a regimental title and its equivalent Army rank.'
      : 'Study the badges in order, from the first stripe to the most senior ranks.';
    document.querySelector('.library-promo .text-link').innerHTML = (names ? 'Browse regimental names ' : 'Explore all 19 ranks ') + icon('arrow');
    if (practice) renderPractice();
    else if (studying) renderLearning();
    else renderLibrary();
    const url = new URL(location.href);
    if (names) url.searchParams.set('mode', 'names');
    else url.searchParams.delete('mode');
    if (practice) url.searchParams.delete('view');
    else url.searchParams.set('view', view);
    try { history.replaceState(history.state, '', url); } catch { /* Direct file viewers may lock the URL. */ }
    if (changed) {
      $('page-title').tabIndex = -1;
      $('page-title').focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }

  function renderSession(session) {
    const { questions, answers } = session;
    const correct = answers.filter((answer, i) => answer === questions[i].id).length;
    const ticks = questions.map((q, i) => `<i class="${i < answers.length ? (answers[i] === q.id ? 'correct' : 'miss') : ''}"></i>`).join('');
    $('session').innerHTML = `
      <div class="session-head">${icon('signal')}<h2 id="session-title">This session</h2></div>
      <div class="session-total"><strong>${answers.length}</strong><span>of ${questions.length} answered</span></div>
      <div class="progress" aria-hidden="true">${ticks}</div>
      <div class="scoreline"><span>${icon('check')}Correct</span><b>${correct}</b></div>
      <div class="scoreline"><span>${icon('retry')}Missed</span><b>${answers.length - correct}</b></div>`;
  }

  function titleSpecimen(item) {
    return `<div class="title-specimen">
      <div class="title-field"><span class="level-label">Standard rank</span><strong class="level-name">${byId.get(item.rankId).name}</strong></div>
      <div class="title-field"><span class="level-label">Regiment or corps</span><strong class="unit-name">${item.unit}</strong></div></div>`;
  }

  function cardCopy(id) {
    if (mode === 'names') {
      const item = titleById.get(id);
      const rank = byId.get(item.rankId);
      return {
        name: item.title,
        context: `${item.unit} · ${rank.name} level`,
        explanation: item.note || `${item.unit} uses ${item.title} at ${rank.name} level.`,
        clue: `The title begins with “${item.title.charAt(0)}”.`
      };
    }
    const rank = byId.get(id);
    return { name: rank.name, context: rank.badge, explanation: rank.badge + ' ' + rank.cue, clue: rank.badge };
  }

  function renderPractice() {
    resetNotice?.replaceChildren();
    if (!currentSession()) newSession();
    const session = currentSession();
    renderSession(session);
    if (session.index === session.questions.length) { renderResults(session); return; }
    const question = session.questions[session.index];
    const names = mode === 'names';
    const card = cardCopy(question.id);
    const item = names ? titleById.get(question.id) : byId.get(question.id);
    const answer = session.answers[session.index];
    const correct = answer === question.id;
    const title = session.review ? 'Review drill' : (names ? 'Regimental titles' : 'Recognition drill');
    const compare = names ? `<button class="text-link" type="button" data-compare="${item.rankId}">${icon('book')}Compare names</button>` : '';
    const choices = question.choices.map((id, i) => {
      const right = answer && id === question.id;
      const wrong = answer && id === answer && !correct;
      const key = right ? icon('check') : wrong ? icon('close') : 'ABCD'[i];
      return `<button type="button" data-answer="${id}" class="answer ${right ? 'right' : wrong ? 'wrong' : ''}" ${answer ? 'disabled' : ''}>
        <span class="key" aria-hidden="true">${key}</span>${names ? titleById.get(id).title : byId.get(id).name}</button>`;
    }).join('');
    $('drill').innerHTML = `
      <div class="drill-top"><span class="drill-type">${icon('cards')}${title}</span>
      <span class="q-count">Question ${session.index + 1} of ${session.questions.length}</span></div>
      ${names ? titleSpecimen(item) : specimen(item)}
      <div class="question-body"><h2 tabindex="-1" id="question-title">${names ? 'Which regimental title is used here?' : 'Which rank is this?'}</h2><div class="answers">${choices}</div>
      ${answer ? `<div class="feedback"><strong>${correct ? 'Correct' : 'Answer'} · ${card.name}</strong><p>${card.explanation}</p></div>
        <div class="question-actions">${compare || '<span></span>'}<button type="button" class="primary" data-action="next">${session.index === session.questions.length - 1 ? 'See results' : 'Next question'} ${icon('arrow')}</button></div>`
      : `<div class="question-actions"><button class="clue-button" type="button" data-action="clue" aria-controls="clue-text" aria-expanded="${clueOpen}">${icon('clue')}${clueOpen ? 'Hide clue' : 'Show clue'}</button>${compare}<span class="keyboard-note">A–${'ABCD'[question.choices.length - 1]} to answer</span></div>
        <p id="clue-text" class="clue-text" ${clueOpen ? '' : 'hidden'}>${card.clue}</p>`}</div>`;
  }

  function renderResults(session) {
    const number = session.questions.length;
    const correct = session.answers.filter((answer, i) => answer === session.questions[i].id).length;
    const review = reviewQueue();
    const reviewCount = review.length > 6 ? `6 of ${review.length}` : review.length;
    const missed = session.questions.filter((q, i) => session.answers[i] !== q.id);
    const term = mode === 'names' ? 'title' : 'rank';
    $('drill').innerHTML = `<div class="results"><span class="result-mark">${icon('check')}</span>
      <h2 id="question-title" tabindex="-1">Round complete</h2><p>You identified <strong>${correct} of ${number}</strong> ${term}${number === 1 ? '' : 's'} correctly.</p>
      ${missed.length ? `<ul class="review-list">${missed.map(q => {
        const card = cardCopy(q.id);
        return `<li><strong>${card.name}</strong><br><small>${card.context}</small></li>`;
      }).join('')}</ul>` : ''}
      ${review.length ? `<p>Identify each review ${term} correctly twice in a row to clear it.</p>` : ''}
      <div class="result-actions">${review.length ? `<button class="primary" data-action="review">${icon('retry')}Review ${reviewCount} ${term}${review.length === 1 ? '' : 's'}</button>` : ''}
      <button class="${review.length ? 'secondary' : 'primary'}" data-action="again">New round ${icon('arrow')}</button></div></div>`;
  }

  function choose(id) {
    const session = currentSession();
    const question = session.questions[session.index];
    if (!question || session.answers.length > session.index || !question.choices.includes(id)) return;
    session.answers.push(id);
    data.stats = engine.recordAnswer(data.stats, question.id, id === question.id);
    save();
    renderPractice();
    const card = cardCopy(question.id);
    announce(`${id === question.id ? 'Correct.' : 'The answer is'} ${card.name}. ${card.explanation}`);
    document.querySelector('[data-action="next"]').focus({ preventScroll: true });
  }

  function focusQuestion() {
    $('question-title')?.focus({ preventScroll: true });
    if (window.matchMedia('(max-width: 660px)').matches) $('drill').scrollIntoView({ block: 'start' });
  }

  function studyDeck() {
    return mode === 'names' ? scopedTitles().filter(item => group === 'Names' || item.rankId === group)
      : ranks.filter(rank => belongs(rank, group));
  }

  function studyPositionKey() {
    const scope = mode === 'names' ? selectedUnits() : [];
    return studyPrefix + JSON.stringify([mode, group, scope]);
  }

  function currentStudyId(deck) {
    const key = studyPositionKey();
    if (!studyPositions.has(key)) {
      let saved;
      try { saved = localStorage.getItem(key); } catch { storageAvailable = false; }
      studyPositions.set(key, deck.some(card => card.id === saved) ? saved : deck[0]?.id);
    }
    return studyPositions.get(key);
  }

  function moveStudy(id) {
    const key = studyPositionKey();
    studyPositions.set(key, id);
    try { localStorage.setItem(key, id); } catch {
      storageAvailable = false;
      $('storage-status').innerHTML = icon('device') + 'Progress available for this visit';
    }
    renderLearning();
    $('learn-heading')?.focus({ preventScroll: true });
    if (window.matchMedia('(max-width: 660px)').matches) $('learn-card').scrollIntoView({ block: 'start' });
  }

  function renderLearning() {
    resetNotice?.replaceChildren();
    const deck = studyDeck();
    const id = currentStudyId(deck);
    const names = mode === 'names';
    const card = names ? window.RankLearning.studyCard : window.RankLearning.badgeCard;
    $('learn-card').innerHTML = card(deck, id, revealed);
    $('learn-contents').hidden = !names;
    if (!names) return;
    const showUnits = new Set(deck.map(item => item.unit)).size > 1;
    $('learn-contents').innerHTML = `<div class="contents-heading"><h2>In this set</h2><span>${deck.length} ${deck.length === 1 ? 'card' : 'cards'}</span></div>
      <ol>${deck.map(item => `<li><button type="button" data-learn-jump="${item.id}" ${item.id === id ? 'aria-current="step"' : ''}>
        <span>${byId.get(item.rankId).name}${showUnits ? `<small>${item.unit}</small>` : ''}</span>${icon('arrow')}</button></li>`).join('')}</ol>`;
    const active = $('learn-contents').querySelector('[aria-current="step"]');
    if (active) {
      const list = active.closest('ol');
      const offset = active.getBoundingClientRect().top - list.getBoundingClientRect().top;
      if (offset + active.offsetHeight > list.clientHeight) list.scrollTop = offset;
    }
  }

  function studyAction(action) {
    if (action === 'practice') { showView('practice'); return; }
    if (action === 'flip') {
      revealed = !revealed;
      renderLearning();
      $('learn-card').querySelector('[data-learn-action="flip"]').focus({ preventScroll: true });
      announce(revealed ? $('learn-heading').textContent : 'Answer hidden');
      return;
    }
    const deck = studyDeck();
    const index = deck.findIndex(card => card.id === currentStudyId(deck));
    const next = deck[index + (action === 'next' ? 1 : -1)];
    if (next) moveStudy(next.id);
  }

  function renderLibrary() {
    resetNotice?.replaceChildren();
    const names = mode === 'names';
    $('library-search').hidden = !names;
    $('library-filters').hidden = names;
    if (names) {
      $('clear-search').hidden = !$('title-search').value;
      const term = $('title-search').value.trim().toLocaleLowerCase('en-GB');
      const rows = scopedTitles().filter(item =>
        [item.title, item.unit, window.ArmyTitles.scopeOf(item), byId.get(item.rankId).name].some(label => label.toLocaleLowerCase('en-GB').includes(term)));
      $('library-list').innerHTML = rows.length ? window.RankLearning.library(rows)
        : '<p class="empty-search">No titles match that search in the selected scope.</p>';
      return;
    }
    const pending = new Set(reviewQueueForLibrary());
    $('library-filters').innerHTML = ['All', 'Soldier', 'Officer'].map(deck =>
      `<button data-filter="${deck}" aria-pressed="${deck === filter}">${deck === 'All' ? 'All ranks' : deck + ' ranks'}</button>`).join('');
    $('library-list').innerHTML = ['Soldier','Officer'].filter(deck => filter === 'All' || filter === deck).map(deck => {
      const items = ranks.filter(rank => rank.group === deck);
      return `<section class="library-group"><div class="library-heading"><h2>${deck} ranks</h2><span>${items.length} ranks · junior to senior</span></div>
        <div class="library-grid">${items.map(rank => `<button class="library-row" data-study="${rank.id}"><span class="thumb">${patch(rank.id)}</span><span><strong>${rank.name}</strong>
        ${pending.has(rank.id) ? '<small>In review</small>' : ''}</span>${icon('arrow')}</button>`).join('')}</div></section>`;
    }).join('');
  }

  function reviewQueueForLibrary() {
    return ranks.filter(rank => engine.needsReview(data.stats, rank.id)).map(rank => rank.id);
  }

  function openStudy(id, focusNext, compareOpen = false) {
    const rank = byId.get(id);
    if (!rank) return;
    studyId = id;
    const track = ranks.filter(item => item.group === rank.group);
    const pos = track.indexOf(rank);
    const dialog = $('study');
    const comparison = window.ArmyTitles.compare(rank.id, mode === 'names' ? selectedUnits() : null);
    dialog.innerHTML = `<div class="dialog-head"><span class="kicker">${rank.group} ranks · ${pos + 1} of ${track.length}</span><button type="button" class="icon-button" data-action="close" aria-label="Close rank card">${icon('close')}</button></div>
      ${specimen(rank)}<h2 id="study-title" tabindex="-1">${rank.name}</h2><p>${rank.badge}</p><p class="cue">${rank.cue}</p>
      ${comparison ? `<details class="title-comparison" ${compareOpen ? 'open' : ''}><summary>${icon('down','disclosure-icon')}Names at this rank</summary>${comparison}</details>` : ''}
      <div class="study-nav"><button type="button" class="text-link" data-step="-1" ${pos === 0 ? 'disabled' : ''}>${icon('arrow','flip')} Previous rank</button>
      <button type="button" class="text-link" data-step="1" ${pos === track.length - 1 ? 'disabled' : ''}>Next rank ${icon('arrow')}</button></div>`;
    if (!dialog.open) dialog.showModal();
    const navButton = focusNext && dialog.querySelector(`[data-step="${focusNext}"]:not(:disabled)`);
    const comparisonSummary = compareOpen && dialog.querySelector('.title-comparison summary');
    (navButton || comparisonSummary || $('study-title')).focus({ preventScroll: !comparisonSummary });
    if (focusNext) announce(rank.name + '. ' + rank.badge);
  }

  const scopePicker = window.ScopePicker.mount({
    button: $('scope-button'), dialog: $('scope-dialog'), units: window.ArmyTitles.scopes, getSelected: selectedUnits,
    onApply(units) {
      if (!setUnits(units)) return;
      $('title-search').value = '';
      revealed = true;
      showView(view);
      announce('Scope updated. ' + (units.length === 1 ? units[0] : `${units.length} units selected.`));
    }
  });
  $('title-search').addEventListener('input', renderLibrary);
  $('clear-search').addEventListener('click', () => {
    $('title-search').value = '';
    renderLibrary();
    $('title-search').focus();
  });
  $('deck').addEventListener('change', event => {
    group = data.group = event.target.value;
    clueOpen = false;
    revealed = true;
    showView(view); save();
    announce((mode === 'names' ? 'Rank focus changed to ' : 'Practice set changed to ') + $('deck').selectedOptions[0].text);
  });
  document.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || button.disabled) return;
    if (button.dataset.mode) { switchMode(button.dataset.mode); return; }
    if (button.dataset.view) { showView(button.dataset.view); return; }
    if (button.dataset.learnAction) { studyAction(button.dataset.learnAction); return; }
    if (button.dataset.learnJump) { moveStudy(button.dataset.learnJump); return; }
    if (button.dataset.titleDetail) {
      const item = titleById.get(button.dataset.titleDetail);
      if (!item) return;
      returnFocus = button;
      $('study').innerHTML = window.RankLearning.detail(item);
      $('study').showModal();
      $('study-title').focus({ preventScroll: true });
      return;
    }
    if (button.dataset.answer) { choose(button.dataset.answer); return; }
    if (button.dataset.filter) {
      filter = button.dataset.filter; renderLibrary();
      document.querySelector(`[data-filter="${filter}"]`).focus({ preventScroll: true }); return;
    }
    if (button.dataset.study) { returnFocus = button; openStudy(button.dataset.study); return; }
    if (button.dataset.compare) { returnFocus = button; openStudy(button.dataset.compare, null, true); return; }
    if (button.dataset.step) {
      const track = ranks.filter(rank => rank.group === byId.get(studyId).group);
      const next = track[track.findIndex(rank => rank.id === studyId) + Number(button.dataset.step)];
      if (next) openStudy(next.id, button.dataset.step, $('study').querySelector('.title-comparison')?.open);
      return;
    }
    switch (button.dataset.action) {
      case 'close': $('study').close(); break;
      case 'clue':
        clueOpen = !clueOpen; renderPractice();
        document.querySelector('[data-action="clue"]').focus({ preventScroll: true });
        if (clueOpen) announce($('clue-text').textContent);
        break;
      case 'next': {
        const session = currentSession();
        if (session.answers.length !== session.index + 1) return;
        session.index++; clueOpen = false; save(); renderPractice(); focusQuestion(); break;
      }
      case 'again':
      case 'review': newSession(button.dataset.action === 'review'); renderPractice(); focusQuestion(); break;
    }
  });
  $('study').addEventListener('close', () => { returnFocus?.focus({ preventScroll: true }); });
  if (resetDialog) {
    $('reset-progress').addEventListener('click', () => resetDialog.showModal());
    resetDialog.querySelector('form').addEventListener('submit', event => {
      if (event.submitter?.value !== 'reset') return;
      resetProgress(true);
      try { localStorage.setItem(resetKey, String(Date.now())); } catch { storageAvailable = false; }
    });
    window.addEventListener('storage', event => {
      if (event.key === resetKey && event.newValue !== null) resetProgress(false);
    });
  }
  document.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey || event.repeat ||
        view === 'library' || resetDialog?.open || $('study').open || $('scope-dialog').open ||
        event.target.closest('select,input,textarea,[contenteditable="true"]')) return;
    if (view === 'study') {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        studyAction(event.key === 'ArrowRight' ? 'next' : 'prev');
      }
      return;
    }
    const key = event.key.toUpperCase();
    if (!/^[ABCD]$/.test(key)) return;
    const target = document.querySelectorAll('[data-answer]:not(:disabled)')['ABCD'.indexOf(key)];
    if (target) { event.preventDefault(); target.click(); }
  });
  $('samples').innerHTML = ['sergeant','major','captain'].map(id => `<span class="sample">${patch(id)}</span>`).join('');
  rememberMode();
  const entryView = new URLSearchParams(location.search).get('view');
  showView(['study', 'library'].includes(entryView) ? entryView : 'practice');
  save();
})();
