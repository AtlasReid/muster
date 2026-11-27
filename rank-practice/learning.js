(() => {
  'use strict';

  const ranks = window.ARMY_RANKS;
  const byId = new Map(ranks.map(rank => [rank.id, rank]));
  const rankOrder = new Map(ranks.map((rank, index) => [rank.id, index]));
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
  const escape = value => String(value).replace(/[&<>"]/g, character => entities[character]);
  const icon = (id, flipped = false) =>
    `<svg class="icon${flipped ? ' flip' : ''}" aria-hidden="true" focusable="false"><use href="#${id}"/></svg>`;

  function sourceList(item) {
    if (!item.sources.length) return '';
    return `<details class="learning-sources">
      <summary>Sources for this title ${icon('down')}</summary>
      <ul role="list">${item.sources.map(source => `<li><a href="${escape(source.url)}" target="_blank" rel="noopener noreferrer">${escape(source.label)}</a></li>`).join('')}</ul>
    </details>`;
  }

  function insignia(rank, compact = false) {
    return `<div class="specimen learning-specimen${compact ? ' compact' : ''}" role="img"
      aria-label="${escape(rank.group)} insignia. ${escape(rank.badge)}">
      <span class="patch" aria-hidden="true">${window.rankInsignia(rank.id)}</span>
    </div>`;
  }

  function titleContext(item, rank) {
    return `<div class="learning-context">
      <div class="learning-context-text">
        <p class="level-label">Regiment or corps</p><p class="learning-unit">${escape(item.unit)}</p>
        <p class="learning-rank"><span>Standard rank</span> <strong>${escape(rank.name)}</strong></p>
      </div>
      <figure class="learning-reference">${insignia(rank, true)}<figcaption>Standard insignia</figcaption></figure>
    </div>`;
  }

  function titleAnswer(item, inDialog = false) {
    const headingId = inDialog ? 'study-title' : 'learn-heading';
    return `<p class="level-label">Regimental title</p>
      <h2 id="${headingId}" tabindex="-1">${escape(item.title)}</h2>
      <p class="learning-note">${escape(item.note)}</p>
      ${sourceList(item)}`;
  }

  function topBar(label, index, count) {
    return `<div class="drill-top"><span class="drill-type">${icon('book')}${label}</span>
      <span class="q-count">Card ${index + 1} of ${count}</span></div>`;
  }

  function navigation(index, count, revealed, answerName) {
    return `<div class="learning-controls">
      <button class="secondary" type="button" data-learn-action="flip" aria-expanded="${revealed}" aria-controls="learn-answer">
        ${revealed ? 'Hide' : 'Reveal'} ${answerName}
      </button>
      <button class="text-link" type="button" data-learn-action="practice">Practise this set ${icon('arrow')}</button>
    </div>
    <div class="learning-pages">
      <button class="text-link" type="button" data-learn-action="prev"${index === 0 ? ' disabled' : ''}>${icon('arrow', true)} Previous card</button>
      <button class="text-link" type="button" data-learn-action="next"${index === count - 1 ? ' disabled' : ''}>Next card ${icon('arrow')}</button>
    </div>`;
  }

  const empty = '<p class="learning-empty">No cards in this set.</p>';

  function studyCard(items, currentId, revealed = true) {
    if (!items.length) return empty;
    const index = Math.max(0, items.findIndex(item => item.id === currentId));
    const item = items[index];
    return `<div class="learning-card">
      ${topBar('Regimental names', index, items.length)}
      ${titleContext(item, byId.get(item.rankId))}
      <div class="learning-body">
        <div id="learn-answer" class="learning-answer">${revealed ? titleAnswer(item) :
          '<h2 id="learn-heading" tabindex="-1">What title does this unit use?</h2>'}</div>
        ${navigation(index, items.length, revealed, 'title')}
      </div>
    </div>`;
  }

  function badgeCard(items, currentId, revealed = true) {
    if (!items.length) return empty;
    const index = Math.max(0, items.findIndex(rank => rank.id === currentId));
    const rank = items[index];
    return `<div class="learning-card">
      ${topBar(escape(rank.group) + ' insignia', index, items.length)}
      ${insignia(rank)}
      <div class="learning-body">
        <div id="learn-answer" class="learning-answer">${revealed ?
          `<h2 id="learn-heading" tabindex="-1">${escape(rank.name)}</h2><p class="learning-badge-description">${escape(rank.badge)}</p>
          <p class="learning-note">${escape(rank.cue)}</p>` :
          '<h2 id="learn-heading" tabindex="-1">Which rank wears this insignia?</h2>'}</div>
        ${navigation(index, items.length, revealed, 'rank')}
      </div>
    </div>`;
  }

  function library(items) {
    if (!items.length) return empty;
    const units = new Map();
    for (const item of items) {
      if (!units.has(item.unit)) units.set(item.unit, []);
      units.get(item.unit).push(item);
    }
    const unitNames = [...units.keys()].sort((a, b) => a.localeCompare(b, 'en-GB'));
    return `<div class="title-catalogue">${unitNames.map(unit => {
      const entries = units.get(unit).sort((a, b) => rankOrder.get(a.rankId) - rankOrder.get(b.rankId));
      return `<section class="unit-entry"><h2>${escape(unit)}</h2>
        <div class="unit-columns" aria-hidden="true"><span>Regimental title</span><span>Standard rank</span></div>
        <ul>${entries.map(item => `<li><button type="button" data-title-detail="${escape(item.id)}">
          <strong>${escape(item.title)}</strong><span><span class="sr-only">Standard rank </span>${escape(byId.get(item.rankId).name)}</span>${icon('arrow')}
        </button></li>`).join('')}</ul>
      </section>`;
    }).join('')}</div>`;
  }

  function detail(item) {
    return `<div class="learning-detail">
      <div class="dialog-head"><span class="drill-type">${icon('book')}Regimental names</span>
        <button type="button" class="icon-button" aria-label="Close study card" data-action="close">${icon('close')}</button></div>
      ${titleContext(item, byId.get(item.rankId))}
      <div class="learning-answer">${titleAnswer(item, true)}</div>
    </div>`;
  }

  window.RankLearning = { studyCard, badgeCard, library, detail };
})();
