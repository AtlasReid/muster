(() => {
  'use strict';

  const deck = window.musterDeck;
  const alphabet = deck.id === 'alphabet';
  const panel = document.getElementById('game-panel');
  const aside = document.getElementById('game-aside');
  const status = document.getElementById('game-status');
  const setSelect = document.getElementById('game-set');
  const lengthSelect = document.getElementById('round-length');
  const viewButtons = document.querySelectorAll('[data-game-view]');
  const resetDialog = document.getElementById('reset-dialog');
  const resetNotice = document.getElementById('reset-notice');
  const prefix = `muster.${deck.id}.v1.`;
  const memory = new Map();

  // Keep the current session usable when this browser blocks local storage.
  function read(key) {
    try { return JSON.parse(localStorage.getItem(prefix + key)) ?? memory.get(key); }
    catch { return memory.get(key); }
  }

  function write(key, value) {
    memory.set(key, value);
    try { localStorage.setItem(prefix + key, JSON.stringify(value)); } catch { /* Session-only state. */ }
  }

  const params = new URLSearchParams(location.search);
  const requestedView = params.get('view') || read('view');
  const availableViews = Array.from(viewButtons, button => button.dataset.gameView);
  let view = availableViews.includes(requestedView) ? requestedView : availableViews[0];
  let set = deck.sets.find(item => item.id === (params.get('set') || read('set'))) || deck.sets[0];
  let roundLength = alphabet && (params.get('length') || read('length')) === 'full' ? 'full' : 'quick';
  let byId, studyCards, round, study;

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function action(label, className, click) {
    const button = el('button', className, label);
    button.type = 'button';
    button.addEventListener('click', click);
    return button;
  }

  function sourceLink(source) {
    const link = el('a', 'game-source', source.label);
    link.href = source.url;
    return link;
  }

  function shuffle(items) {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function recentIds() {
    const saved = read(set.id + '.recent');
    return Array.isArray(saved) ? saved.filter(id => byId.has(id)) : [];
  }

  function roundKey() {
    // Existing quick rounds keep their original storage key.
    return set.id + (roundLength === 'full' ? '.full.round' : '.round');
  }

  function roundLimit() {
    return roundLength === 'full' ? set.cards.length : 6;
  }

  function newRound(retry) {
    const pool = retry || shuffle(set.cards);
    if (!retry && roundLength === 'quick') {
      const recent = recentIds();
      pool.sort((a, b) => recent.indexOf(a.id) - recent.indexOf(b.id));
    }
    const available = [...new Set(set.cards.map(card => card.answer))];
    const used = new Set();
    const items = [];
    for (const card of pool) {
      const key = card.roundGroup ?? card.answer;
      if (used.has(key)) continue;
      used.add(key);
      let options = [];
      if (!alphabet) {
        const distractors = shuffle(available.filter(answer => answer !== card.answer)).slice(0, 3);
        options = shuffle([card.answer, ...distractors]);
      }
      items.push({ id: card.id, options, response: null });
      if (items.length === roundLimit()) break;
    }
    round = { index: 0, items };
    write(roundKey(), round);
  }

  function validRound(value) {
    if (!Array.isArray(value?.items) || !value.items.length || value.items.length > roundLimit() ||
        !Number.isInteger(value.index) || value.index < 0 || value.index > value.items.length) return false;
    if (new Set(value.items.map(item => item?.id)).size !== value.items.length) return false;
    const answers = new Set(set.cards.map(card => card.answer));
    return value.items.every((item, index) => {
      const card = byId.get(item?.id);
      if (!card || !Array.isArray(item.options)) return false;
      if (!alphabet && (!item.options.includes(card.answer) || !item.options.every(answer => answers.has(answer)))) return false;
      if (item.response === null) return index >= value.index;
      return index <= value.index && typeof item.response === 'string' &&
        (alphabet || item.options.includes(item.response));
    });
  }

  function loadSet() {
    byId = new Map(set.cards.map(card => [card.id, card]));
    const fronts = new Set();
    studyCards = set.cards.filter(card => {
      const name = card.front || card.prompt;
      if (fronts.has(name)) return false;
      fronts.add(name);
      return true;
    });
    study = read(set.id + '.study');
    if (!studyCards.some(card => card.id === study?.id)) study = { id: studyCards[0].id, revealed: false };
    round = read(roundKey());
    if (!validRound(round)) newRound();
  }

  function isCorrect(item) {
    if (item.response === null || item.skipped) return false;
    const answer = byId.get(item.id).answer;
    if (!alphabet) return item.response === answer;
    const typed = item.response.trim().toLowerCase();
    return answer === 'X-ray' ? /^x[- ]?ray$/.test(typed) : typed === answer.toLowerCase();
  }

  function focusHeading() {
    const heading = panel.querySelector('h2');
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }

  function choose(response, skipped = false) {
    const item = round.items[round.index];
    if (!item || item.response !== null || (!response.trim() && !skipped)) return;
    item.response = response.trim();
    if (skipped) item.skipped = true;
    write(roundKey(), round);
    write(set.id + '.recent', [...recentIds().filter(id => id !== item.id), item.id]);
    render();
    panel.querySelector('.game-next').focus({ preventScroll: true });
    const card = byId.get(item.id);
    status.textContent = `${isCorrect(item) ? 'Correct.' : 'The answer is ' + card.answer + '.'} ${card.detail}`;
  }

  function renderInput() {
    const form = el('form', 'game-answer-form');
    const label = el('label', 'game-input-label', 'Code word');
    label.htmlFor = 'typed-answer';
    const input = el('input', 'game-input');
    input.id = 'typed-answer';
    input.name = 'answer';
    input.autocomplete = 'off';
    input.autocapitalize = 'off';
    input.setAttribute('autocorrect', 'off');
    input.setAttribute('aria-describedby', 'question-instruction question-specimen');
    input.spellcheck = false;
    input.required = true;
    input.maxLength = 64;
    const submit = el('button', 'game-primary', 'Check answer');
    submit.type = 'submit';
    const skip = action('I don’t know', 'game-secondary game-skip', () => choose('', true));
    form.append(label, input, submit, skip);
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (input.value.trim()) choose(input.value);
      else input.focus();
    });
    panel.append(form);
  }

  function renderChoices(item, card) {
    const choices = el('div', 'game-choices');
    for (const answer of item.options) {
      const button = action(answer, 'game-choice', () => choose(answer));
      if (item.response !== null) {
        button.disabled = true;
        if (answer === card.answer || answer === item.response) {
          const correct = answer === card.answer;
          button.dataset.result = correct ? 'correct' : 'wrong';
          button.append(el('span', 'game-result-label', correct ? 'Correct answer' : 'Your answer'));
        }
      }
      choices.append(button);
    }
    panel.append(choices);
  }

  function renderStats() {
    const answered = round.items.filter(item => item.response !== null);
    const correct = answered.filter(isCorrect).length;
    const stats = el('dl', 'game-stats');
    for (const [label, count] of [['Answered', `${answered.length} of ${round.items.length}`], ['Correct', correct], ['To revisit', answered.length - correct]]) {
      const line = el('div');
      line.append(el('dt', '', label), el('dd', '', count));
      stats.append(line);
    }
    aside.append(el('h2', 'game-aside-title', 'This round'), stats);
  }

  function renderPractice() {
    renderStats();
    if (round.index === round.items.length) {
      const misses = round.items.filter(item => !isCorrect(item)).map(item => byId.get(item.id));
      panel.append(el('p', 'game-kicker', 'Round complete'),
        el('h2', 'game-prompt', `${round.items.length - misses.length} of ${round.items.length} correct`));
      if (misses.length) {
        const list = el('ul', 'game-review-list');
        for (const card of misses) {
          const row = el('li');
          row.append(el('span', '', alphabet ? card.front : card.prompt), el('strong', '', card.answer));
          list.append(row);
        }
        panel.append(el('h3', 'game-review-title', 'To revisit'), list);
      }
      function begin(cards) { newRound(cards); render(); focusHeading(); }
      const actions = el('div', 'game-actions');
      if (misses.length) actions.append(action('Practise missed answers', 'game-primary', () => begin(misses)));
      actions.append(action('New round', misses.length ? 'game-secondary' : 'game-primary', () => begin()));
      panel.append(actions);
      return;
    }
    const item = round.items[round.index];
    const card = byId.get(item.id);
    panel.append(el('p', 'game-kicker', `Question ${round.index + 1} of ${round.items.length}`));
    if (alphabet) {
      const specimen = el('div', 'game-specimen', card.front);
      specimen.id = 'question-specimen';
      panel.append(specimen);
    }
    const question = el('h2', 'game-prompt', card.prompt);
    question.id = 'question-instruction';
    panel.append(question);
    if (alphabet && item.response === null) renderInput();
    if (!alphabet) {
      const instruction = deck.choiceInstruction ?? (set.id === 'values'
        ? 'Which Army value best fits this situation?' : 'Which standard of conduct best fits this situation?');
      if (instruction) panel.append(el('p', 'game-instruction', instruction));
      renderChoices(item, card);
    }
    if (item.response === null) return;
    const correct = isCorrect(item);
    const feedback = el('div', 'game-feedback');
    feedback.dataset.result = correct ? 'correct' : 'wrong';
    feedback.append(el('strong', '', correct ? `Correct. ${card.answer}.` : `The answer is ${card.answer}.`));
    if (alphabet && !correct) {
      feedback.append(el('p', '', item.skipped ? 'You can practise this again at the end of the round.' : `You entered “${item.response}”.`));
    }
    feedback.append(el('p', 'game-detail', card.detail));
    if (card.source) feedback.append(sourceLink(card.source));
    const next = action(round.index + 1 === round.items.length ? 'See results' : 'Next question', 'game-primary game-next', () => {
      round.index++;
      write(roundKey(), round);
      render();
      focusHeading();
      if (alphabet) panel.querySelector('.game-input')?.focus({ preventScroll: true });
    });
    panel.append(feedback, next);
  }

  function openStudyCard(card, revealed = false) {
    study = { id: card.id, revealed };
    write(set.id + '.study', study);
    render();
    focusHeading();
    panel.scrollIntoView({ block: 'nearest' });
  }

  function renderStudy() {
    const index = studyCards.findIndex(card => card.id === study.id);
    const card = studyCards[index];
    const prompt = card.studyPrompt || (alphabet ? card.prompt : `What does ${card.front} mean in practice?`);
    panel.append(el('p', 'game-kicker', `Study card ${index + 1} of ${studyCards.length}`));
    if (alphabet) panel.append(el('div', 'game-specimen', card.front));
    panel.append(el('h2', 'game-prompt', prompt));
    const reveal = action(study.revealed ? 'Hide answer' : 'Show answer', 'game-secondary game-reveal', () => {
      study.revealed = !study.revealed;
      write(set.id + '.study', study);
      render();
      panel.querySelector('.game-reveal').focus({ preventScroll: true });
      status.textContent = study.revealed ? card.back || card.answer : 'Answer hidden.';
    });
    reveal.setAttribute('aria-expanded', String(study.revealed));
    panel.append(reveal);
    if (study.revealed) {
      const detail = el('div', 'game-feedback');
      if (card.source && card.back) {
        detail.append(el('span', 'game-caption', 'Muster study summary'),
          el('p', 'game-meaning', card.back), sourceLink(card.source),
          el('span', 'game-caption game-example-label', 'Practice example'));
      } else {
        detail.append(el('strong', '', card.back || card.answer));
      }
      if (!alphabet && !card.studyPrompt) detail.append(el('p', 'game-example', card.prompt));
      detail.append(el('p', 'game-detail', card.detail));
      if (card.source && !card.back) detail.append(sourceLink(card.source));
      panel.append(detail);
    } else if (card.source) {
      panel.append(sourceLink(card.source));
    }
    const nav = el('div', 'game-actions');
    const prev = action('Previous card', 'game-secondary', () => openStudyCard(studyCards[index - 1]));
    const next = action('Next card', 'game-primary', () => openStudyCard(studyCards[index + 1]));
    prev.disabled = index === 0;
    next.disabled = index === studyCards.length - 1;
    nav.append(prev, next);
    panel.append(nav);
    const list = el('ul', 'game-list');
    for (const entry of studyCards) {
      const row = el('li');
      const button = action(entry.front || entry.prompt, '', () => openStudyCard(entry));
      if (entry.id === card.id) button.setAttribute('aria-current', 'true');
      row.append(button);
      list.append(row);
    }
    aside.append(el('h2', 'game-aside-title', set.mnemonic || 'In this set'), list);
    if (set.listSource) aside.append(sourceLink(set.listSource));
  }

  function render() {
    if (resetNotice) resetNotice.textContent = '';
    panel.replaceChildren();
    aside.replaceChildren();
    status.textContent = '';
    if (lengthSelect) lengthSelect.closest('.game-toolbar').hidden = view !== 'practice';
    for (const button of viewButtons) button.setAttribute('aria-pressed', String(button.dataset.gameView === view));
    if (view === 'study') renderStudy();
    else if (view === 'recall') {
      window.musterRecall.render({
        set, panel, aside, status, read, write,
        onStudy(name) {
          view = 'study';
          rememberLocation();
          openStudyCard(studyCards.find(card => card.front === name), true);
        }
      });
    } else renderPractice();
  }

  function rememberLocation() {
    write('set', set.id);
    write('view', view);
    const url = new URL(location.href);
    url.searchParams.set('set', set.id);
    url.searchParams.set('view', view);
    if (lengthSelect) {
      write('length', roundLength);
      url.searchParams.set('length', roundLength);
    }
    try { history.replaceState(history.state, '', url); } catch { /* Some file viewers restrict navigation. */ }
  }

  if (setSelect) {
    for (const item of deck.sets) {
      const option = el('option', '', item.label);
      option.value = item.id;
      setSelect.append(option);
    }
    setSelect.value = set.id;
    setSelect.addEventListener('change', () => {
      set = deck.sets.find(item => item.id === setSelect.value);
      loadSet();
      rememberLocation();
      render();
      status.textContent = set.label;
    });
  }
  if (lengthSelect) {
    lengthSelect.value = roundLength;
    lengthSelect.addEventListener('change', () => {
      roundLength = lengthSelect.value;
      loadSet();
      rememberLocation();
      render();
      status.textContent = lengthSelect.selectedOptions[0].textContent;
    });
    rememberLocation();
  }
  for (const button of viewButtons) button.addEventListener('click', () => {
    view = button.dataset.gameView;
    rememberLocation();
    render();
  });

  function refreshAfterReset() {
    memory.clear();
    loadSet();
    render();
    resetNotice.textContent = deck.resetNotice || (alphabet ? 'Spelling Alphabet progress reset.' : 'Progress reset for both sets.');
  }

  if (resetDialog) {
    document.getElementById('reset-progress').addEventListener('click', () => resetDialog.showModal());
    resetDialog.querySelector('form').addEventListener('submit', event => {
      if (event.submitter?.value !== 'reset') return;
      try {
        // Progress keys start with a set ID and a dot. View and length preferences have no set ID.
        for (const key of Object.keys(localStorage)) {
          if (key.startsWith(prefix) && key.slice(prefix.length).includes('.')) {
            localStorage.removeItem(key);
          }
        }
      } catch { /* Session-only state. */ }
      refreshAfterReset();
      // Other open copies of this game must also discard their in-memory answers.
      write('lastReset', Date.now());
    });
  }

  window.addEventListener('storage', event => {
    if (resetDialog && event.key === prefix + 'lastReset') {
      refreshAfterReset();
      return;
    }
    if (event.key === prefix + roundKey()) {
      const updated = read(roundKey());
      if (validRound(updated)) {
        round = updated;
        if (view === 'practice') render();
      }
    }
  });
  loadSet();
  render();
})();
