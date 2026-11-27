(function () {
  'use strict';

  const example = [
    ['Towel', 'towel'], ['Toothbrush', 'toothbrush'], ['Socks', 'socks'],
    ['Notebook', 'notebook'], ['Pen', 'pen'], ['Water bottle', 'bottle'],
    ['Soap', 'soap'], ['Comb', 'comb']
  ];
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
  let deck = (params.get('set') || read('set')) === 'custom' && custom.length ? 'custom' : 'example';
  let mode = (params.get('mode') || read('mode')) === 'recall' ? 'recall' : 'spot';
  let view = (params.get('view') || read('view')) === 'study' ? 'study' : 'practice';
  let round;
  let editorOriginal;

  const kit = () => deck === 'custom' ? custom : example.map(([name]) => name);
  const roundKey = () => `${deck}.${mode}`;
  const listName = () => deck === 'custom' ? 'My kit list' : 'Example list';

  function answerKey(value) {
    const key = normalise(value);
    if (deck !== 'example') return key;
    const aliases = { sock: 'socks', pairofsocks: 'socks', notepad: 'notebook', bottleofwater: 'waterbottle', barofsoap: 'soap' };
    return Object.hasOwn(aliases, key) ? aliases[key] : key;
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
      const picture = example.find(([name]) => normalise(name) === normalise(item))?.[1] || 'tag';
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
    return round.questions.filter((q, i) => i < round.answers.length && answerKey(round.answers[i]) !== answerKey(q.target))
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
    const correct = answerKey(answer) === answerKey(q.target);
    const feedback = node('div', 'game-feedback kit-feedback');
    feedback.tabIndex = -1;
    feedback.dataset.result = correct ? 'correct' : 'wrong';
    feedback.append(node('strong', '', (correct ? 'Correct. ' : 'The missing item was ') + q.target + '.'));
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
    const keys = new Set(typed.map(answerKey));
    const targets = new Set(round.targets.map(answerKey));
    return {
      correct: round.targets.filter(item => keys.has(answerKey(item))),
      missed: round.targets.filter(item => !keys.has(answerKey(item))),
      extra: typed.filter(item => !targets.has(answerKey(item)))
    };
  }

  function renderRecall() {
    if (!round.checked) {
      const retry = round.targets.length !== kit().length;
      title(retry ? 'Missed items' : 'Whole-list recall', retry ? 'Recall the missing items' : 'What’s on your kit list?',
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
    const again = button('Recall the full list again', () => newRound(), !missed.length);
    if (missed.length) actions(button('Retry missed items', () => newRound(missed), true), again);
    else actions(again);
  }

  function renderAside() {
    aside.append(node('h2', 'game-aside-title', listName()));
    aside.append(node('p', '', deck === 'custom' ? 'Your personal list, saved in this browser.' :
      'These sample items are for memory practice. Use your joining instructions for your own packing list.'));
    const stats = node('dl', 'game-stats');
    const values = [['Items on list', kit().length]];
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

  function render() {
    $('reset-notice').textContent = '';
    $('kit-set').value = deck;
    $('kit-set').querySelector('[value="custom"]').disabled = !custom.length;
    $('kit-mode').value = mode;
    $('mode-control').hidden = view === 'study';
    $('edit-list').textContent = custom.length ? 'Edit my list' : 'Create my list';
    document.querySelectorAll('button[data-view]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === view)));
    panel.replaceChildren();
    aside.replaceChildren();
    if (view === 'study') {
      title('Study', listName());
      layout(kit(), 'All items in the selected kit list');
      actions(button('Practise this list', () => {
        view = 'practice';
        chooseLocation();
        move();
      }, true));
    } else if (mode === 'spot') renderSpot();
    else renderRecall();
    renderAside();
  }

  document.querySelectorAll('button[data-view]').forEach(b => b.addEventListener('click', () => {
    view = b.dataset.view;
    chooseLocation();
    move();
  }));
  $('kit-set').addEventListener('change', event => {
    deck = event.target.value;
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
    $('kit-status').textContent = 'Your kit list is ready.';
  });

  const reset = $('reset-dialog');
  $('reset-progress').addEventListener('click', () => reset.showModal());
  reset.querySelector('form').addEventListener('submit', event => {
    if (event.submitter?.value !== 'reset') return;
    for (const name of ['example', 'custom']) {
      for (const type of ['spot', 'recall']) save(`${name}.${type}`, null);
    }
    loadRound();
    render();
    $('reset-notice').textContent = 'Kit Check progress reset.';
  });

  window.addEventListener('storage', event => {
    if (event.key === prefix + 'list' || event.key === null) {
      custom = getCustomList();
      if (deck === 'custom' && !custom.length) deck = 'example';
    } else if (event.key !== prefix + roundKey()) return;
    loadRound();
    render();
  });
  loadRound();
  render();
})();
