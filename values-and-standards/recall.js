(() => {
  'use strict';

  function el(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function button(text, className, click) {
    const element = el('button', className, text);
    element.type = 'button';
    element.addEventListener('click', click);
    return element;
  }

  function normalise(text) {
    return text.toLowerCase().replace(/[\s\u2010-\u2015-]+/g, '');
  }

  function matches(input, name) {
    const answer = normalise(input);
    return answer === normalise(name) || (name === 'Professional' && answer === 'totallyprofessional');
  }

  function render({ set, panel, aside, status, read, write, onStudy }) {
    const names = [...new Set(set.cards.map(card => card.answer))];
    const mnemonic = set.mnemonic || names.map(name => name[0]).join('');
    const key = set.id + '.recall';
    const saved = read(key);
    // Filter the stored list against the current content and retain the mnemonic order.
    const priorNames = Array.isArray(saved?.names) ? names.filter(name => saved.names.includes(name)) : [];
    let active = priorNames.length ? priorNames : names;
    let checked = priorNames.length > 0 && saved.checked === true;
    let answers = Object.fromEntries(active.map(name => [
      name, typeof saved?.answers?.[name] === 'string' ? saved.answers[name].slice(0, 96) : ''
    ]));
    const noun = set.id === 'values' ? 'value' : 'standard';

    function save() {
      write(key, { names: active, answers: { ...answers }, checked });
    }

    function restart(selection) {
      active = selection;
      answers = {};
      checked = false;
      save();
      draw();
      panel.querySelector('input').focus();
    }

    function draw() {
      panel.replaceChildren();
      aside.replaceChildren();
      const missed = active.filter(name => !matches(answers[name] || '', name));
      const score = `${active.length - missed.length} of ${active.length} correct`;
      panel.append(el('p', 'game-kicker', checked ? 'Recall results' : 'Name recall'));
      const heading = el('h2', 'game-prompt',
        checked ? score : active.length === names.length ? `What does ${mnemonic} stand for?` : 'Recall the missed names');
      heading.tabIndex = -1;
      panel.append(heading);
      if (!checked) panel.append(el('p', 'game-detail',
        `Type the full ${noun} for each letter. Leave any you want to review blank.`));

      const form = el('form', 'recall-form');
      const fields = el('div', 'recall-fields');
      const inputs = new Map();
      for (const name of active) {
        const initial = name[0];
        const row = el('div', 'recall-row');
        if (checked) {
          const correct = matches(answers[name] || '', name);
          row.dataset.result = correct ? 'correct' : 'wrong';
          row.append(el('span', 'recall-letter', initial));
          const result = el('div', 'recall-result');
          result.append(el('strong', '', name));
          const typed = (answers[name] || '').trim();
          result.append(el('p', 'recall-feedback', correct ? 'Correct.' : typed ? `To revisit. You entered “${typed}”.` : 'To revisit. Left blank.'));
          const study = button('Study meaning', 'recall-meaning', () => onStudy(name));
          study.setAttribute('aria-label', `Study the meaning of ${name}`);
          row.append(result, study);
        } else {
          const input = el('input', 'game-input');
          input.id = `recall-${set.id}-${initial}`;
          input.name = `name-${initial}`;
          input.maxLength = 96;
          input.autocomplete = 'off';
          input.spellcheck = false;
          input.setAttribute('autocorrect', 'off');
          input.value = answers[name] || '';
          const label = el('label', 'recall-letter', initial);
          label.htmlFor = input.id;
          label.append(el('span', 'visually-hidden', `, enter the ${noun} beginning with this letter`));
          input.addEventListener('input', () => {
            answers[name] = input.value;
            save();
          });
          inputs.set(name, input);
          row.append(label, input);
        }
        fields.append(row);
      }
      const actions = el('div', 'game-actions');
      if (checked) {
        if (missed.length) actions.append(button('Retry missed names', 'game-primary', () => restart(missed)));
        actions.append(button('Try all again', missed.length ? 'game-secondary' : 'game-primary', () => restart(names)));
      } else {
        const check = el('button', 'game-primary', 'Check names');
        check.type = 'submit';
        actions.append(check);
      }
      form.append(fields, actions);
      form.addEventListener('submit', event => {
        event.preventDefault();
        if (checked) return;
        for (const [name, input] of inputs) answers[name] = input.value;
        checked = true;
        save();
        draw();
        panel.querySelector('h2').focus();
      });
      const orderedInputs = [...inputs.values()];
      orderedInputs.forEach((input, index) => {
        const next = orderedInputs[index + 1];
        input.enterKeyHint = next ? 'next' : 'done';
        if (next) input.addEventListener('keydown', event => {
          if (event.key === 'Enter' && !event.isComposing) {
            event.preventDefault();
            next.focus();
          }
        });
      });
      panel.append(form);

      aside.append(el('h2', 'game-aside-title', set.label), el('p', 'recall-mnemonic', mnemonic));
      if (set.listSource) {
        const reference = el('a', 'game-source', set.listSource.label);
        reference.href = set.listSource.url;
        aside.append(reference);
      }
      status.textContent = checked ? score : '';
    }
    draw();
  }

  window.musterRecall = { render };
})();
