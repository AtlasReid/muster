(() => {
  'use strict';

  function mount({ button, dialog, units, onApply, getSelected }) {
    const unitNames = [...new Set(units)];
    const headingId = dialog.id + '-heading';
    const icon = id => `<svg class="icon" aria-hidden="true" focusable="false"><use href="#${id}"/></svg>`;
    button.type = 'button';
    button.innerHTML = `<span class="scope-selection"></span>${icon('down')}`;
    const selectionLabel = button.querySelector('.scope-selection');
    button.setAttribute('aria-haspopup', 'dialog');
    button.setAttribute('aria-controls', dialog.id);
    dialog.setAttribute('aria-labelledby', headingId);
    dialog.innerHTML = `
      <header class="scope-head">
        <h2 id="${headingId}" tabindex="-1">Choose units</h2>
        <div class="scope-actions">
          <button type="button" data-scope-choice="all">All units</button>
          <button type="button" data-scope-choice="none">Deselect all</button>
        </div>
      </header>
      <div class="scope-grid" role="group" aria-label="Regiments and corps"></div>
      <div class="scope-footer">
        <span class="scope-count" role="status"></span>
        <button type="button" class="secondary" data-scope-cancel>Cancel</button>
        <button type="button" class="primary" data-scope-apply>Apply</button>
      </div>`;

    const grid = dialog.querySelector('.scope-grid');
    const count = dialog.querySelector('.scope-count');
    const apply = dialog.querySelector('[data-scope-apply]');
    const unitButtons = new Map();
    for (const name of [...unitNames].sort((a, b) => a.localeCompare(b, 'en-GB'))) {
      const unitButton = document.createElement('button');
      unitButton.type = 'button';
      unitButton.setAttribute('aria-pressed', 'false');
      const text = document.createElement('span');
      text.textContent = name;
      unitButton.insertAdjacentHTML('afterbegin', icon('check'));
      unitButton.append(text);
      unitButton.addEventListener('click', () => {
        const pressed = unitButton.getAttribute('aria-pressed') === 'true';
        unitButton.setAttribute('aria-pressed', String(!pressed));
        updateDraft();
      });
      grid.append(unitButton);
      unitButtons.set(name, unitButton);
    }

    function currentSelection() {
      const chosen = getSelected();
      if (chosen == null) return unitNames;
      const selection = new Set(chosen);
      return unitNames.filter(name => selection.has(name));
    }

    function refresh() {
      const selected = currentSelection();
      const summary = selected.length === unitNames.length ? 'All units'
        : selected.length === 1 ? selected[0] : `${selected.length} units`;
      selectionLabel.textContent = summary;
      button.setAttribute('aria-label', 'Choose units, ' + summary);
      button.title = summary;
      button.setAttribute('aria-expanded', String(dialog.open));
    }

    function draftSelection() {
      return unitNames.filter(name => unitButtons.get(name).getAttribute('aria-pressed') === 'true');
    }

    function updateDraft() {
      const selected = draftSelection();
      apply.disabled = selected.length === 0;
      count.textContent = selected.length ? `${selected.length} selected` : 'Choose at least one unit';
    }

    function setDraft(names) {
      const selection = new Set(names);
      for (const [name, unitButton] of unitButtons) {
        unitButton.setAttribute('aria-pressed', String(selection.has(name)));
      }
      updateDraft();
    }

    button.addEventListener('click', () => {
      if (dialog.open) return;
      setDraft(currentSelection());
      dialog.showModal();
      button.setAttribute('aria-expanded', 'true');
      dialog.querySelector('h2').focus({ preventScroll: true });
      dialog.scrollTop = 0;
    });
    dialog.querySelector('[data-scope-choice="all"]').addEventListener('click', () => setDraft(unitNames));
    dialog.querySelector('[data-scope-choice="none"]').addEventListener('click', () => setDraft([]));
    dialog.querySelector('[data-scope-cancel]').addEventListener('click', () => dialog.close());
    apply.addEventListener('click', () => {
      const selected = draftSelection();
      if (!selected.length) return;
      onApply(selected);
      dialog.close();
    });
    // Keep the underlying quiz's single-key answer shortcuts out of this modal.
    dialog.addEventListener('keydown', event => event.stopPropagation());
    dialog.addEventListener('close', () => {
      refresh();
      button.focus({ preventScroll: true });
    });
    refresh();
    return { refresh };
  }

  window.ScopePicker = { mount };
})();
