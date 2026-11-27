(function () {
  'use strict';

  const pirbright = 'pirbright-2013';
  const archive = window.pirbrightKit;
  const groups = archive.groups.map(group => ({
    ...group,
    id: group.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  }));
  const allEntries = groups.flatMap(group => group.items);
  const entriesByName = new Map(allEntries.map(entry => [entry.name, entry]));
  const itemIcons = new Map([
    ['towel', 'towel'], ['toothbrush', 'toothbrush'], ['socks', 'socks'], ['notebook', 'notebook'],
    ['pen', 'pen'], ['waterbottle', 'bottle'], ['soap', 'soap'], ['comb', 'comb']
  ]);
  for (const entry of allEntries) {
    if (entry.icon) {
      for (const label of [entry.name, ...(entry.aliases || [])]) itemIcons.set(normalise(label), entry.icon);
    }
  }
  const $ = id => document.getElementById(id);
  const prefix = 'muster.kit-check.v1.';
  const memory = new Map();
  const panel = $('game-panel');
  const aside = $('game-aside');
  const params = new URLSearchParams(location.search);

  function read(key) {
    if (memory.has(key)) return memory.get(key);
    try { return JSON.parse(localStorage.getItem(prefix + key)); }
    catch { return null; }
  }

  function save(key, value) {
    try {
      if (value === null) localStorage.removeItem(prefix + key);
      else localStorage.setItem(prefix + key, JSON.stringify(value));
      memory.delete(key);
    } catch {
      // A readable store may still reject new data when it is full.
      memory.set(key, value);
    }
  }

  function normalise(value) {
    return value.normalize('NFKD').toLowerCase().replace(/\p{M}/gu, '')
      .trim().replace(/^(?:a|an|the)\s+/, '').replace(/[^\p{L}\p{N}]/gu, '');
  }

  function lines(value) {
    const seen = new Set();
    return value.split(/\r?\n/).map(line => line.trim().replace(/^(?:[-*•]|\d+[.)])\s+/, '').trim())
      .filter(line => {
        const key = normalise(line);
        if (!key || seen.has(key)) return false;
        seen.add(key);
        return true;
      });
  }

  function shuffled(values) {
    const copy = [...values];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function getCustomList() {
    const stored = read('list');
    return Array.isArray(stored) && stored.every(item => typeof item === 'string') ? lines(stored.join('\n')) : [];
  }

  function node(tag, className, content) {
    const result = document.createElement(tag);
    if (className) result.className = className;
    if (content !== undefined) result.textContent = content;
    return result;
  }

  function button(label, handler, primary = false) {
    const result = node('button', primary ? 'game-primary' : 'game-secondary', label);
    result.type = 'button';
    result.addEventListener('click', handler);
    return result;
  }

  function actions(...buttons) {
    const row = node('div', 'game-actions');
    row.append(...buttons);
    panel.append(row);
  }

  let custom = getCustomList();
  let deck = (params.get('set') || read('set')) === 'custom' && custom.length ? 'custom' : pirbright;
  let mode = (params.get('mode') || read('mode')) === 'recall' ? 'recall' : 'spot';
  let view = (params.get('view') || read('view')) === 'practice' ? 'practice' : 'study';
  let section = (deck === pirbright && params.get('section')) || read(pirbright + '.section') || 'all';
  let round;
  let editorOriginal;

  const selectedGroups = () => section === 'all' ? groups : groups.filter(group => group.id === section);
  const kit = () => deck === 'custom' ? custom : selectedGroups().flatMap(group => group.items.filter(item => item.practice).map(item => item.name));
  const listName = () => deck === 'custom' ? 'My joining list' : archive.title;

  function roundKey(name = deck, type = mode, group = section) {
    return name === pirbright && group !== 'all' ? `${name}.${group}.${type}` : `${name}.${type}`;
  }

  function availableGroups() {
    return view === 'study' ? groups : groups.filter(group => group.items.some(item => item.practice));
  }

  function validateSection() {
    if (deck === pirbright && !availableGroups().some(group => group.id === section)) section = 'all';
  }

  const numberWords = [
    'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
    'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'
  ];
  const count = '(\\d+|' + numberWords.join('|') + ')';
  const leadingCount = new RegExp('^' + count + '(?:\\s*x\\s+|\\s*×\\s*|\\s+)(?:(pairs?)\\s+of\\s+)?(.+)$', 'i');
  const trailingCount = new RegExp('^(.+?)(?:\\s+x\\s*|\\s*×\\s*)' + count + '$', 'i');

  function quantityAndName(value) {
    const text = value.trim().toLowerCase();
    const first = leadingCount.exec(text);
    const last = !first && trailingCount.exec(text);
    const number = first?.[1] || last?.[2];
    const quantity = number === undefined ? null : /^\d+$/.test(number) ? Number(number) : numberWords.indexOf(number);
    return {
      quantity, unit: first?.[2] ? 'pair' : '',
      name: normalise(first?.[3] || last?.[1] || text)
    };
  }

  function itemLabel(line) {
    return line.split(/\s+(?:\(|\[|[-–—]\s)/u)[0];
  }

  function matchesLine(typed, line) {
    const target = quantityAndName(itemLabel(line));
    if (typed.quantity !== null && (typed.quantity !== target.quantity || typed.unit !== target.unit)) return false;
    return typed.name === target.name || typed.name + 's' === target.name || typed.name === target.name + 's';
  }

  function answerItem(value) {
    const key = normalise(value);
    if (!key) return null;
    const items = kit();
    const exact = items.find(item => normalise(item) === key);
    if (exact) return exact;
    const typed = quantityAndName(value);
    const matches = items.filter(item => matchesLine(typed, item) ||
      (deck === pirbright && entriesByName.get(item).aliases?.some(alias =>
        normalise(alias) === key || (typed.quantity !== null && matchesLine(typed, alias)))));
    return matches.length === 1 ? matches[0] : null;
  }

  function fresh(targets) {
    const items = kit();
    const list = JSON.stringify(items);
    if (mode === 'recall') return { list, targets: targets || [...items], draft: '', checked: false };
    const chosen = targets || shuffled(items).slice(0, 6);
    const questions = chosen.map(target => {
      const others = shuffled(items.filter(item => item !== target)).slice(0, 5);
      return { target, layout: shuffled([target, ...others]), remaining: shuffled(others) };
    });
    return { list, questions, index: 0, ready: false, draft: '', answers: [] };
  }

  function loadRound() {
    if (!kit().length) {
      round = null;
      return;
    }
    const stored = read(roundKey());
    let valid = stored?.list === JSON.stringify(kit()) && typeof stored.draft === 'string';
    if (valid && mode === 'recall') {
      valid = Array.isArray(stored.targets) && stored.targets.length > 0 && stored.targets.every(item => kit().includes(item))
        && typeof stored.checked === 'boolean';
    } else if (valid) {
      valid = Array.isArray(stored.questions) && stored.questions.length > 0 &&
        stored.questions.every(q => q && kit().includes(q.target) && Array.isArray(q.layout) && Array.isArray(q.remaining)) &&
        Number.isInteger(stored.index) && stored.index >= 0 && stored.index <= stored.questions.length &&
        Array.isArray(stored.answers) && stored.answers.every(a => typeof a === 'string') &&
        stored.answers.length >= stored.index && stored.answers.length <= Math.min(stored.index + 1, stored.questions.length);
    }
    round = valid ? stored : fresh();
    if (!valid) persistRound();
  }

  function persistRound() { save(roundKey(), round); }

  function chooseLocation() {
    save('view', view);
    save('mode', mode);
    save('set', deck);
    const url = new URL(location.href);
    url.searchParams.set('view', view);
    url.searchParams.set('mode', mode);
    url.searchParams.set('set', deck);
    if (deck === pirbright) save(pirbright + '.section', section);
    if (deck === pirbright && section !== 'all') url.searchParams.set('section', section);
    else url.searchParams.delete('section');
    try { history.replaceState(null, '', url); } catch { /* Some local file viewers restrict URL changes. */ }
  }

  function move(focusSelector = 'h2') {
    render();
    const target = panel.querySelector(focusSelector);
    if (target) target.focus({ preventScroll: true });
  }

  function newRound(targets) {
    round = fresh(targets);
    persistRound();
    move();
  }

  function title(kicker, text, detail) {
    const heading = node('h2', 'game-prompt', text);
    heading.tabIndex = -1;
    panel.append(node('p', 'game-kicker', kicker), heading);
    if (detail) panel.append(node('p', 'game-detail', detail));
  }

  function layout(items, label) {
    if (!items.length) {
      panel.append(node('p', 'game-feedback', 'The layout is empty.'));
      return;
    }
    const grid = node('ul', 'kit-layout');
    grid.setAttribute('aria-label', label);
    for (const item of items) {
      const tile = node('li');
      const picture = itemIcons.get(normalise(item)) || itemIcons.get(quantityAndName(itemLabel(item)).name) || 'tag';
      const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      icon.setAttribute('viewBox', '0 0 40 32');
      icon.setAttribute('aria-hidden', 'true');
      const use = document.createElementNS(icon.namespaceURI, 'use');
      use.setAttribute('href', '#kit-' + picture);
      icon.append(use);
      tile.append(icon, node('span', '', item));
      grid.append(tile);
    }
    panel.append(grid);
  }

  function itemList(label, items) {
    if (!items.length) return;
    const ul = node('ul', 'kit-match-list');
    for (const item of items) ul.append(node('li', '', item));
    panel.append(node('h3', 'game-review-title', label), ul);
  }

  function responseForm(whole, onCheck) {
    const form = node('form', whole ? 'game-answer-form kit-recall-form' : 'game-answer-form');
    const field = node(whole ? 'textarea' : 'input', 'game-input');
    field.id = 'kit-answer';
    field.autocomplete = 'off';
    if (whole) field.rows = 5;
    const label = node('label', '', whole ? 'Your list, one item per line' : 'Missing item');
    label.htmlFor = field.id;
    field.value = round.draft;
    field.addEventListener('input', () => {
      round.draft = field.value;
      persistRound();
    });
    const check = node('button', 'game-primary', whole ? 'Check my list' : 'Check answer');
    check.type = 'submit';
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (!field.value.trim()) { field.focus(); return; }
      onCheck(field.value);
    });
    form.append(label, field, check, button(whole ? 'Show answers' : 'Show missing item', () => onCheck(whole ? field.value : '')));
    panel.append(form);
  }

  function spotMisses() {
    return round.questions.filter((q, i) => i < round.answers.length && answerItem(round.answers[i]) !== q.target)
      .map(q => q.target);
  }

  function renderSpot() {
    const total = round.questions.length;
    if (round.index === total) {
      const misses = spotMisses();
      title('Round complete', `${total - misses.length} of ${total} correct`);
      itemList('Items to practise', misses);
      const again = button('New round', () => newRound(), !misses.length);
      if (misses.length) actions(button('Retry missed items', () => newRound(shuffled(misses)), true), again);
      else actions(again);
      return;
    }
    const q = round.questions[round.index];
    const step = `Layout ${round.index + 1} of ${total}`;
    if (!round.ready) {
      title(step, 'Study this layout', 'Memorise these items. One will be removed when you’re ready.');
      layout(q.layout, 'Complete layout');
      actions(button('Hide one item', () => {
        round.ready = true;
        persistRound();
        move('#kit-answer');
      }, true));
      return;
    }
    title(step, 'Which item is missing?');
    layout(q.remaining, 'Remaining items');
    if (round.answers.length === round.index) {
      responseForm(false, value => {
        round.answers.push(value.trim());
        round.draft = '';
        persistRound();
        move('.kit-feedback');
      });
      return;
    }
    const answer = round.answers[round.index];
    const correct = answerItem(answer) === q.target;
    const feedback = node('div', 'game-feedback kit-feedback');
    feedback.tabIndex = -1;
    feedback.dataset.result = correct ? 'correct' : 'wrong';
    feedback.append(node('strong', '', (correct ? 'Correct. ' : 'The missing item was ') + q.target + '.'));
    const detail = deck === pirbright && entriesByName.get(q.target).detail;
    if (detail) feedback.append(node('p', '', detail));
    if (answer && !correct) feedback.append(node('p', '', `Your answer was “${answer}”.`));
    panel.append(feedback);
    actions(button(round.index + 1 === total ? 'See results' : 'Next layout', () => {
      round.index++;
      round.ready = false;
      persistRound();
      move();
    }, true));
  }

  function recallResult() {
    const typed = lines(round.draft);
    const matches = typed.map(answerItem);
    const recalled = new Set(matches);
    return {
      correct: round.targets.filter(item => recalled.has(item)),
      missed: round.targets.filter(item => !recalled.has(item)),
      extra: typed.filter((item, index) => !round.targets.includes(matches[index]))
    };
  }

  function renderRecall() {
    if (!round.checked) {
      const retry = round.targets.length !== kit().length;
      const sectionName = deck === pirbright && section !== 'all' && selectedGroups()[0].title;
      const prompt = sectionName ? `What’s in the ${sectionName} section?` : 'What’s on your kit list?';
      title(retry ? 'Missed items' : sectionName ? 'Section recall' : 'Whole-list recall', retry ? 'Recall the missing items' : prompt,
        `Write the ${round.targets.length === 1 ? 'item' : `${round.targets.length} items`} from memory, in any order.`);
      responseForm(true, value => {
        round.draft = value;
        round.checked = true;
        persistRound();
        move();
      });
      return;
    }
    const { correct, missed, extra } = recallResult();
    title('Recall results', `${correct.length} of ${round.targets.length} recalled`);
    itemList('Missed items', missed);
    itemList('Extra entries', extra);
    itemList('Recalled items', correct);
    const again = button(deck === pirbright && section !== 'all' ? 'Recall this section again' : 'Recall the full list again', () => newRound(), !missed.length);
    if (missed.length) actions(button('Retry missed items', () => newRound(missed), true), again);
    else actions(again);
  }

  function renderAside() {
    aside.append(node('h2', 'game-aside-title', view === 'study' ? 'About this list' : listName()));
    if (deck === 'custom') {
      aside.append(node('p', '', 'The items you copied from your joining instructions are saved in this browser.'));
    } else {
      aside.append(node('p', '', 'Practice covers the common packing items on the Pirbright list. Study also includes conditional items, optional extras, issued kit and things to leave at home.'));
      const sources = node('p', 'kit-sources');
      const packing = node('a', '', 'Packing list (pp. 8–9)');
      packing.href = archive.source;
      const paperwork = node('a', '', 'Joining paperwork (p. 7)');
      paperwork.href = archive.documents;
      sources.append(packing, document.createTextNode(' '), paperwork);
      aside.append(sources);
    }
    const stats = node('dl', 'game-stats');
    const values = [[deck === 'custom' ? 'Items on list' : 'Items to practise', kit().length]];
    if (view === 'practice' && mode === 'spot') {
      values.push(['Layouts checked', `${round.answers.length} of ${round.questions.length}`], ['Correct', round.answers.length - spotMisses().length]);
    } else if (view === 'practice' && round.checked) {
      values.push(['Recalled', `${recallResult().correct.length} of ${round.targets.length}`]);
    }
    for (const [label, value] of values) {
      const entry = node('div');
      entry.append(node('dt', '', label), node('dd', '', value));
      stats.append(entry);
    }
    aside.append(stats);
  }

  function switchView(nextView) {
    view = nextView;
    validateSection();
    chooseLocation();
    loadRound();
    move();
  }

  function renderStudy() {
    const heading = deck === pirbright && section !== 'all' ? selectedGroups()[0].title : listName();
    title('Study', heading);
    if (kit().length) {
      const label = deck === pirbright && section !== 'all' ? 'Practise this section' : 'Practise this list';
      actions(button(label, () => switchView('practice'), true));
    }
    if (deck === 'custom') {
      layout(custom, 'All items on your joining list');
      return;
    }
    const sections = node('div', 'kit-study-groups');
    for (const group of selectedGroups()) {
      const block = node('section', 'kit-study-group');
      const list = node('ul', 'kit-study-list');
      for (const entry of group.items) {
        const row = node('li');
        row.append(node('strong', '', entry.name));
        if (entry.status) row.append(node('span', 'kit-item-status', entry.status));
        if (entry.detail) row.append(node('span', 'kit-item-note', entry.detail));
        list.append(row);
      }
      if (section === 'all') block.append(node('h3', '', group.title));
      block.append(list);
      sections.append(block);
    }
    panel.append(sections);
  }

  function renderSections() {
    $('section-control').hidden = deck === 'custom';
    if (deck === 'custom') return;
    const control = $('kit-section');
    control.replaceChildren(new Option('All sections', 'all'));
    for (const group of availableGroups()) control.add(new Option(group.title, group.id));
    control.value = section;
  }

  function render() {
    $('reset-notice').textContent = '';
    $('kit-set').value = deck;
    $('kit-set').querySelector('[value="custom"]').disabled = !custom.length;
    $('kit-mode').value = mode;
    $('mode-control').hidden = view === 'study';
    $('edit-list').textContent = custom.length ? 'Edit my joining list' : 'Add my joining list';
    renderSections();
    document.querySelectorAll('button[data-view]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === view)));
    panel.replaceChildren();
    aside.replaceChildren();
    if (view === 'study') renderStudy();
    else if (mode === 'spot') renderSpot();
    else renderRecall();
    renderAside();
  }

  document.querySelectorAll('button[data-view]').forEach(b => b.addEventListener('click', () => switchView(b.dataset.view)));
  $('kit-set').addEventListener('change', event => {
    deck = event.target.value;
    validateSection();
    chooseLocation();
    loadRound();
    render();
  });
  $('kit-section').addEventListener('change', event => {
    section = event.target.value;
    chooseLocation();
    loadRound();
    render();
  });
  $('kit-mode').addEventListener('change', event => {
    mode = event.target.value;
    chooseLocation();
    loadRound();
    render();
  });

  const editor = $('list-dialog');
  const input = $('kit-items');
  $('edit-list').addEventListener('click', () => {
    editorOriginal = getCustomList();
    input.value = editorOriginal.join('\n');
    input.setCustomValidity('');
    $('edit-note').textContent = custom.length ? 'Changing the items starts fresh practice rounds for this list.' : '';
    editor.showModal();
  });
  input.addEventListener('input', () => input.setCustomValidity(''));
  $('cancel-list').addEventListener('click', () => editor.close());
  $('list-form').addEventListener('submit', event => {
    event.preventDefault();
    const items = lines(input.value);
    if (!items.length) {
      input.setCustomValidity('Enter at least one item, one per line.');
      input.reportValidity();
      return;
    }
    if (JSON.stringify(editorOriginal) !== JSON.stringify(getCustomList())) {
      $('edit-note').textContent = 'Your saved list changed in another tab. Cancel and reopen the editor to see the latest items.';
      return;
    }
    if (JSON.stringify(items) !== JSON.stringify(custom)) {
      save('custom.spot', null);
      save('custom.recall', null);
      save('list', items);
    }
    custom = items;
    deck = 'custom';
    chooseLocation();
    loadRound();
    editor.close();
    render();
    $('kit-status').textContent = 'Your joining list is ready.';
  });

  const reset = $('reset-dialog');
  $('reset-progress').addEventListener('click', () => reset.showModal());
  reset.querySelector('form').addEventListener('submit', event => {
    if (event.submitter?.value !== 'reset') return;
    for (const type of ['spot', 'recall']) {
      for (const name of ['example', 'custom', pirbright]) save(roundKey(name, type, 'all'), null);
      for (const group of groups) save(roundKey(pirbright, type, group.id), null);
    }
    loadRound();
    render();
    $('reset-notice').textContent = 'Kit Check progress reset.';
  });

  window.addEventListener('storage', event => {
    if (event.key === prefix + 'list' || event.key === null) {
      custom = getCustomList();
      if (deck === 'custom' && !custom.length) {
        deck = pirbright;
        validateSection();
        chooseLocation();
      }
    } else if (event.key !== prefix + roundKey()) return;
    loadRound();
    render();
  });
  validateSection();
  if (params.get('set') === 'example' || (params.get('set') === 'custom' && !custom.length)) chooseLocation();
  loadRound();
  render();
})();
