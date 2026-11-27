(() => {
  'use strict';
  const maps = window.musterMaps;
  const $ = id => document.getElementById(id);
  const panel = $('game-panel'), aside = $('game-aside'), select = $('map-topic');
  const topics = [...select.options].map(item => item.value);
  const views = ['practice', 'study'];
  const prefix = 'muster.map-reading.v1.';
  const memory = new Map();
  const sources = {
    symbols: ['OS Explorer map legend (PDF)', 'https://www.ordnancesurvey.co.uk/documents/Explorer-Generic-Legend-English-2022-09.pdf'],
    grids: ['OS grid reference guide (PDF)', 'https://www.ordnancesurvey.co.uk/mapzone/assets/doc/map-skills/Grid-References-en.pdf']
  };
  const studySeeds = [3829, 639913, 679441, 354928];
  const params = new URLSearchParams(location.search);

  function read(key) {
    try { return JSON.parse(localStorage.getItem(prefix + key)) ?? memory.get(key); }
    catch { return memory.get(key); }
  }
  function save(key, data) {
    memory.set(key, data);
    try { localStorage.setItem(prefix + key, JSON.stringify(data)); } catch { /* Current visit only. */ }
  }
  function preference(choices, key) {
    return [params.get(key), read(key)].find(value => choices.includes(value)) || choices[0];
  }
  let topic = preference(topics, 'topic');
  let view = preference(views, 'view');
  let round;
  let study;

  function element(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function action(text, cls, handler) {
    const node = element('button', cls, text);
    node.type = 'button';
    node.addEventListener('click', handler);
    return node;
  }
  function moveFocus(selector = 'h2') {
    const target = panel.querySelector(selector);
    if (!target) return;
    if (selector === 'h2') target.tabIndex = -1;
    target.focus({ preventScroll: true });
  }
  function rememberLocation() {
    save('topic', topic);
    save('view', view);
    const url = new URL(location.href);
    url.searchParams.set('topic', topic);
    url.searchParams.set('view', view);
    try { history.replaceState(history.state, '', url); } catch { /* Direct file viewers may restrict URLs. */ }
  }
  function newRound(missed) {
    const ids = missed ? missed.map(q => q.id) : maps.shuffled(maps.symbols).map(symbol => symbol.id);
    round = { index: 0, questions: ids.map((id, i) => ({
      id, seed: Math.floor(Math.random() * 0x100000000), response: null,
      foil: topic === 'symbols' && missed && maps.byId.has(missed[i].response) ? missed[i].response : null
    })) };
    save(topic + '.round', round);
  }
  function validRound(data) {
    if (!Array.isArray(data?.questions) || !data.questions.length || data.questions.length > 6 ||
        !Number.isInteger(data.index) || data.index < 0 || data.index > data.questions.length) return false;
    return data.questions.every((q, index) => {
      if (!q || !maps.byId.has(q.id) || !Number.isInteger(q.seed) || q.seed < 0 || q.seed > 0xffffffff) return false;
      if (q.foil != null && (!maps.byId.has(q.foil) || q.foil === q.id)) return false;
      if (q.response === null) return index >= data.index;
      if (index > data.index || typeof q.response !== 'string') return false;
      if (q.response === '') return true;
      if (topic === 'symbols') return maps.symbolOptions(q).includes(q.response);
      return (topic === 'four' ? /^\d{4}$/ : /^\d{6}$/).test(q.response);
    });
  }
  function studyCount() { return topic === 'symbols' ? maps.symbols.length : studySeeds.length; }
  function load() {
    round = read(topic + '.round');
    if (!validRound(round)) newRound();
    study = read(topic + '.study');
    if (!study || !Number.isInteger(study.index) || study.index < 0 || study.index >= studyCount() || typeof study.revealed !== 'boolean') {
      study = { index: 0, revealed: false };
    }
  }
  function answer(q) { return topic === 'symbols' ? q.id : maps.gridData(q.seed, topic).answer; }
  function answerLabel(q) {
    if (topic === 'symbols') return maps.byId.get(q.id).name;
    const g = maps.gridData(q.seed, topic);
    return g.east + ' ' + g.north;
  }
  function gridHint(seed) {
    const g = maps.gridData(seed, topic);
    if (topic === 'four') return `The bottom-left corner sits on easting ${g.eastLine} and northing ${g.northLine}. Write the easting first.`;
    return `Start at easting ${g.eastLine} and count ${g.dx} completed tenths to the right. Start at northing ${g.northLine} and count ${g.dy} completed tenths up. The two groups are ${g.east} and ${g.north}.`;
  }
  function choose(value) {
    const q = round.questions[round.index];
    if (!q || q.response !== null) return;
    q.response = value;
    save(topic + '.round', round);
    render();
    moveFocus('.game-next');
    $('game-status').textContent = panel.querySelector('.game-feedback').textContent;
  }
  function renderForm() {
    const form = element('form', 'game-answer-form');
    const label = element('label', '', 'Grid reference');
    label.htmlFor = 'map-answer';
    const input = element('input', 'game-input map-answer');
    input.id = 'map-answer';
    input.type = 'text';
    input.inputMode = 'numeric';
    input.autocomplete = 'off';
    input.maxLength = 20;
    input.setAttribute('aria-describedby', 'map-input-hint map-error');
    const submit = element('button', 'game-primary', 'Check answer');
    submit.type = 'submit';
    const error = element('p', 'map-form-error');
    error.id = 'map-error';
    error.setAttribute('role', 'alert');
    const skip = action('Show answer', 'game-secondary', () => choose(''));
    form.append(label, input, submit, skip);
    form.addEventListener('submit', event => {
      event.preventDefault();
      const value = input.value.replace(/\s+/g, '');
      const length = topic === 'four' ? 4 : 6;
      if (!/^\d+$/.test(value) || value.length !== length) {
        error.textContent = `Enter ${length} digits. You can leave a space between the two groups.`;
        input.setAttribute('aria-invalid', 'true');
        input.focus();
        return;
      }
      choose(value);
    });
    panel.append(form, error);
  }
  function renderPractice() {
    const answered = round.questions.filter(q => q.response !== null);
    const missed = answered.filter(q => q.response !== answer(q));
    const correct = answered.length - missed.length;
    const stats = element('dl', 'game-stats');
    for (const [label, value] of [['Answered', answered.length + ' of ' + round.questions.length], ['Correct', correct], ['To revisit', missed.length]]) {
      const row = element('div');
      row.append(element('dt', '', label), element('dd', '', value));
      stats.append(row);
    }
    aside.append(element('h2', 'game-aside-title', 'This round'), stats);
    if (round.index === round.questions.length) {
      panel.append(element('p', 'game-kicker', 'Round complete'), element('h2', 'game-prompt', correct + ' of ' + round.questions.length + ' correct'));
      if (missed.length) {
        panel.append(element('h3', 'game-review-title', 'To revisit'));
        const list = element('ul', 'game-review-list');
        missed.forEach(q => {
          const row = element('li');
          row.append(element('span', '', 'Question ' + (round.questions.indexOf(q) + 1)), element('strong', '', answerLabel(q)));
          list.append(row);
        });
        panel.append(list);
      }
      const actions = element('div', 'game-actions');
      function begin(questions) { newRound(questions); render(); moveFocus(); }
      if (missed.length) actions.append(action('Practise missed answers', 'game-primary', () => begin(missed)));
      actions.append(action('New round', missed.length ? 'game-secondary' : 'game-primary', () => begin()));
      panel.append(actions);
      return;
    }
    const q = round.questions[round.index];
    const isSymbol = topic === 'symbols';
    const submitted = q.response !== null;
    const heading = isSymbol ? 'Find the ' + maps.byId.get(q.id).name.toLowerCase() + '.' : 'What is the grid reference of the red point?';
    panel.append(element('p', 'game-kicker', `Question ${round.index + 1} of ${round.questions.length}`), element('h2', 'game-prompt', heading));
    const hint = element('p', 'map-instruction', isSymbol ? 'Choose its symbol on the map.' :
      (topic === 'four' ? 'Use four digits for the kilometre square.' : 'Each small square is one tenth of a kilometre. Use six digits.'));
    hint.id = 'map-input-hint';
    panel.append(hint, isSymbol ? maps.symbolScene(q, choose) : maps.gridScene(q.seed, topic, submitted, q.response));
    if (!submitted) {
      if (isSymbol) {
        const actions = element('div', 'game-actions');
        actions.append(action('Show answer', 'game-secondary', () => choose('')));
        panel.append(actions);
      } else renderForm();
      return;
    }
    const right = q.response === answer(q);
    const feedback = element('div', 'game-feedback');
    feedback.dataset.result = right ? 'correct' : 'wrong';
    feedback.append(element('strong', '', (right ? 'Correct. ' : 'The answer is ') + answerLabel(q) + '.'));
    if (!right && q.response) {
      let detail = isSymbol ? 'You chose ' + maps.byId.get(q.response).name.toLowerCase() + '.' : 'You entered ' + q.response + '.';
      if (!isSymbol) {
        const g = maps.gridData(q.seed, topic);
        if (q.response === g.north + g.east) detail += ' You put the northing first.';
      }
      feedback.append(element('p', '', detail));
    }
    feedback.append(element('p', '', isSymbol ? maps.byId.get(q.id).cue : gridHint(q.seed)));
    panel.append(feedback, action(round.index + 1 === round.questions.length ? 'See results' : 'Next question', 'game-primary game-next', () => {
      round.index++;
      save(topic + '.round', round);
      render();
      moveFocus();
    }));
  }

  function openCard(index) {
    study = { index, revealed: false };
    save(topic + '.study', study);
    render();
    moveFocus();
  }
  function studyLabel(i) { return topic === 'symbols' ? maps.symbols[i].name : 'Example ' + (i + 1); }
  function renderStudy() {
    const isSymbol = topic === 'symbols';
    const index = study.index;
    const q = { id: maps.symbols[index].id, seed: studySeeds[index] };
    const heading = isSymbol ? 'Which map feature is this?' : 'Read the ' + (topic === 'four' ? 'four' : 'six') + '-figure reference.';
    panel.append(element('p', 'game-kicker', `Study card ${index + 1} of ${studyCount()}`), element('h2', 'game-prompt', heading));
    if (isSymbol) {
      const sample = element('div', 'map-scene map-sample');
      sample.setAttribute('role', 'img');
      sample.setAttribute('aria-label', maps.symbols[index].shape);
      sample.innerHTML = maps.icon(q.id);
      panel.append(sample);
    } else {
      panel.append(element('p', 'map-instruction', topic === 'four' ? 'Find the bottom-left corner of the square containing the red point.' : 'Read across, then up. Add one digit to each half for tenths of the square.'),
        maps.gridScene(q.seed, topic, study.revealed));
    }
    const actions = element('div', 'game-actions');
    const reveal = action(study.revealed ? 'Hide answer' : 'Show answer', 'game-secondary game-reveal', () => {
      study.revealed = !study.revealed;
      save(topic + '.study', study);
      render();
      moveFocus('.game-reveal');
      $('game-status').textContent = study.revealed ? answerLabel(q) : 'Answer hidden.';
    });
    reveal.setAttribute('aria-expanded', String(study.revealed));
    actions.append(reveal);
    panel.append(actions);
    if (study.revealed) {
      const detail = element('div', 'game-feedback');
      detail.append(element('strong', '', answerLabel(q)), element('p', '', isSymbol ? maps.symbols[index].cue : gridHint(q.seed)));
      panel.append(detail);
    }
    const nav = element('div', 'game-actions');
    const prev = action('Previous card', 'game-secondary', () => openCard(index - 1));
    const next = action('Next card', 'game-primary', () => openCard(index + 1));
    prev.disabled = index === 0;
    next.disabled = index === studyCount() - 1;
    nav.append(prev, next);
    panel.append(nav);
    const list = element('ul', 'game-list');
    for (let i = 0; i < studyCount(); i++) {
      const row = element('li');
      const button = action(studyLabel(i), '', () => openCard(i));
      if (i === index) button.setAttribute('aria-current', 'true');
      row.append(button);
      list.append(row);
    }
    aside.append(element('h2', 'game-aside-title', 'In this set'), list);
  }

  function render() {
    panel.replaceChildren();
    aside.replaceChildren();
    $('game-status').textContent = '';
    $('reset-notice').textContent = '';
    select.value = topic;
    document.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === view)));
    const [label, url] = topic === 'symbols' ? sources.symbols : sources.grids;
    $('map-source').querySelector('span').textContent = label;
    $('map-source').href = url;
    if (view === 'practice') renderPractice();
    else renderStudy();
  }
  select.addEventListener('change', () => {
    topic = select.value;
    rememberLocation();
    load();
    render();
  });
  document.querySelectorAll('[data-view]').forEach(button => button.addEventListener('click', () => {
    view = button.dataset.view;
    rememberLocation();
    render();
  }));
  function refreshReset() {
    memory.clear();
    load();
    render();
    $('reset-notice').textContent = 'Map Reading progress reset.';
  }
  const dialog = $('reset-dialog');
  $('reset-progress').addEventListener('click', () => dialog.showModal());
  dialog.querySelector('form').addEventListener('submit', event => {
    if (event.submitter?.value !== 'reset') return;
    try {
      for (const set of topics) {
        localStorage.removeItem(prefix + set + '.round');
        localStorage.removeItem(prefix + set + '.study');
      }
      localStorage.setItem(prefix + 'lastReset', String(Date.now()));
    } catch { /* Session-only state. */ }
    refreshReset();
  });
  window.addEventListener('storage', event => {
    if (event.key === prefix + 'lastReset' && event.newValue) refreshReset();
    else if (event.newValue && (event.key === prefix + topic + '.round' || event.key === prefix + topic + '.study')) {
      load();
      render();
    }
  });
  load();
  render();
})();
