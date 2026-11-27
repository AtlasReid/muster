(() => {
  'use strict';

  // Original teaching diagrams based on the OS Explorer 1:25 000 legend.
  const symbols = [
    { id: 'parking', name: 'Parking', shape: 'White P in a blue square', cue: 'Look for the white P inside a blue square.',
      art: '<rect x="7" y="7" width="34" height="34" fill="#1474a3"/><path d="M17 35V13h9c10 0 10 15 0 15h-4v7zm5-12h4c4 0 4-6 0-6h-4z" fill="white" fill-rule="evenodd"/>' },
    { id: 'camp', name: 'Camp site', shape: 'Blue triangular tent', cue: 'The sloping sides and opening form a tent.',
      art: '<path d="m21 7 3 4 3-4 2 2-3 5 16 25H6l16-25-3-5zm3 16-6 12h12z" fill="#1474a3" fill-rule="evenodd"/>' },
    { id: 'picnic', name: 'Picnic site', shape: 'Blue table with crossed legs and two seats', cue: 'Find the table top, the crossed supports and the seats on either side.',
      art: '<path d="M10 14h28m-22 1 17 22m-2-22L15 37M4 26h12m16 0h12" stroke="#1474a3" stroke-width="4" fill="none"/>' },
    { id: 'trig', name: 'Triangulation pillar', shape: 'Blue triangle with a central dot', cue: 'The dot inside the open triangle marks a survey pillar.',
      art: '<path d="M24 7 42 38H6z" stroke="#1474a3" stroke-width="3.5" fill="none"/><circle cx="24" cy="27" r="2.8" fill="#1474a3"/>' },
    { id: 'footpath', name: 'Public footpath', shape: 'Green line of short, closely spaced dashes', cue: 'On an Explorer map in England or Wales, short green dashes mark a public footpath.',
      art: '<path d="m2 32 44-17" stroke="#3c8a50" stroke-width="4" stroke-dasharray="5 3" fill="none"/>' },
    { id: 'bridleway', name: 'Public bridleway', shape: 'Green line of longer dashes', cue: 'An Explorer map uses longer green dashes for a public bridleway in England or Wales.',
      art: '<path d="m2 32 44-17" stroke="#3c8a50" stroke-width="4" stroke-dasharray="13 4" fill="none"/>' }
  ];
  const byId = new Map(symbols.map(symbol => [symbol.id, symbol]));

  function shuffled(values, random = Math.random) {
    const result = [...values];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function seeded(seed) {
    let state = seed;
    return () => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 4294967296;
    };
  }

  function symbolOptions(question) {
    const random = seeded(question.seed);
    const others = shuffled(symbols.filter(s => s.id !== question.id), random);
    const distractors = others.slice(0, 3).map(s => s.id);
    if (question.foil && !distractors.includes(question.foil)) distractors[0] = question.foil;
    return shuffled([question.id, ...distractors], random);
  }

  function icon(id) {
    return `<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">${byId.get(id).art}</svg>`;
  }

  // Original fictional terrain. Coordinates in the grid are screen-independent.
  function landscape(seed) {
    const random = seeded(seed);
    const offset = Math.floor(random() * 55);
    const reflect = random() < .5 ? 'translate(360 0) scale(-1 1)' : '';
    return `<g transform="${reflect}">
      <path d="M-12 -12H148c-13 31-43 28-49 49s-5 33-37 33S9 106-12 105z" fill="#d5e1ba"/>
      <path d="M253 260c18-39-1-56 29-77s58 1 88-36v113z" fill="#d7e4c4"/>
      <g fill="none" stroke="#c8ad79" stroke-width="1.1" opacity=".73" transform="translate(${offset} 0)">
        <path d="M-80 129c49-24 100 17 152-5s36-90 99-93S211 5 228-18"/>
        <path d="M-80 138c57-23 99 20 157-4s37-89 95-93S220 18 240-15"/>
        <path d="M-80 147c58-22 104 22 160-3s40-88 95-93S225 28 253-15"/>
        <path d="M-80 157c61-23 109 22 164-2s42-88 95-93S235 31 262-13"/>
      </g>
      <path d="M-8 192c65-5 70-73 110-62s42 70 87 45 56-94 89-83 56 44 95 35" fill="none" stroke="#91c6cf" stroke-width="5"/>
      <path d="M41 258c17-50 66-47 90-93s35-76 99-93 59-47 68-81" fill="none" stroke="#bbab94" stroke-width="5"/>
      <path d="M41 258c17-50 66-47 90-93s35-76 99-93 59-47 68-81" fill="none" stroke="#fff9df" stroke-width="3.4"/>
    </g>`;
  }

  function scene(html, extra = '') {
    const node = document.createElement('div');
    node.className = 'map-scene ' + extra;
    node.innerHTML = html;
    return node;
  }

  function symbolScene(question, onAnswer) {
    const node = scene(`<svg class="map-sheet" viewBox="0 0 360 216" aria-hidden="true">${landscape(question.seed)}</svg>`);
    const positions = [[23,27], [73,32], [35,72], [79,75]];
    symbolOptions(question).forEach((id, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'map-point';
      button.style.left = positions[index][0] + '%';
      button.style.top = positions[index][1] + '%';
      button.setAttribute('aria-label', byId.get(id).shape);
      button.innerHTML = icon(id);
      if (question.response !== null) {
        button.disabled = true;
        if (id === question.id || id === question.response) button.dataset.result = id === question.id ? 'correct' : 'wrong';
      } else button.addEventListener('click', () => onAnswer(id));
      node.append(button);
    });
    return node;
  }

  function gridData(seed, topic) {
    const random = seeded(seed);
    const int = n => Math.floor(random() * n);
    const left = 1 + int(91), bottom = 1 + int(92);
    const column = int(3), row = int(2), dx = int(10), dy = int(10);
    const eastLine = String(left + column).padStart(2, '0');
    const northLine = String(bottom + row).padStart(2, '0');
    const east = eastLine + (topic === 'six' ? dx : '');
    const north = northLine + (topic === 'six' ? dy : '');
    return { left, bottom, column, row, dx, dy, eastLine, northLine, east, north, answer: east + north };
  }

  function answerSquare(g, topic, response) {
    if (!response) return null;
    const six = topic === 'six';
    const n = six ? 3 : 2, factor = six ? 10 : 1;
    const col = Number(response.slice(0, n)) - g.left * factor;
    const row = Number(response.slice(n)) - g.bottom * factor;
    if (col < 0 || col >= 3 * factor || row < 0 || row >= 2 * factor) return null;
    const size = 100 / factor;
    return { x: 34 + col * size, y: 216 - (row + 1) * size, size };
  }

  function gridScene(seed, topic, reveal, response) {
    const g = gridData(seed, topic);
    const six = topic === 'six';
    const x = 34 + g.column * 100, y = 216 - g.row * 100;
    const px = x + g.dx * 10 + 5, py = y - g.dy * 10 - 5;
    const description = `Grid with easting lines starting at ${g.left} on the left and northing lines starting at ${g.bottom} along the bottom. The red point is in column ${g.column + 1} from the left and row ${g.row + 1} from the bottom.${six ? ' Within that square it is in column ' + (g.dx + 1) + ' and row ' + (g.dy + 1) + ' of a ten-by-ten grid, counted from the bottom left.' : ''}`;
    let lines = '';
    for (let i = 0; i <= 3; i++) {
      const gx = 34 + i * 100;
      lines += `<path d="M${gx} 16V216"/><text x="${gx}" y="239" text-anchor="middle">${String(g.left + i).padStart(2, '0')}</text>`;
    }
    for (let i = 0; i <= 2; i++) {
      const gy = 216 - i * 100;
      lines += `<path d="M34 ${gy}H334"/><text x="28" y="${gy + 5}" text-anchor="end">${String(g.bottom + i).padStart(2, '0')}</text>`;
    }
    const guess = response !== g.answer && answerSquare(g, topic, response);
    const node = scene(`<svg class="map-sheet" role="img" aria-label="${description}" viewBox="0 0 360 248">
      <defs><clipPath id="grid-edge"><rect x="34" y="16" width="300" height="200"/></clipPath>
      <pattern id="grid-tenths" width="10" height="10" patternUnits="userSpaceOnUse" x="34" y="16"><path d="M0 10V0h10" fill="none" stroke="#657f80" stroke-width=".65"/></pattern></defs>
      <g clip-path="url(#grid-edge)">${landscape(seed)}${six ? '<rect x="34" y="16" width="300" height="200" fill="url(#grid-tenths)"/>' : ''}</g>
      <g fill="none" stroke="#7099a0" stroke-width="1.5">${lines}</g>
      ${reveal ? `<rect x="${x}" y="${y - 100}" width="100" height="100" fill="#8ab683" fill-opacity=".2" stroke="#426345" stroke-width="${six ? 1 : 2.5}"/>${six ? `<rect x="${px - 5}" y="${py - 5}" width="10" height="10" fill="#b7d0a4" stroke="#426345" stroke-width="2"/>` : ''}` : ''}
      ${guess ? `<rect x="${guess.x + .7}" y="${guess.y + .7}" width="${guess.size - 1.4}" height="${guess.size - 1.4}" fill="#a54c37" fill-opacity=".17" stroke="#8b3d2b" stroke-dasharray="${six ? '2 1' : '7 3'}" stroke-width="2"/>` : ''}
      <circle cx="${px}" cy="${py}" r="4.3" fill="#9c3a2d" stroke="#fff" stroke-width="1.8"/>
    </svg>`);
    if (reveal && response && response !== g.answer) {
      const legend = document.createElement('div');
      legend.className = 'map-key';
      const expected = document.createElement('span');
      expected.className = 'map-key-correct';
      expected.textContent = 'Correct square';
      const entered = document.createElement('span');
      if (guess) entered.className = 'map-key-entered';
      entered.textContent = guess ? 'Your square' : 'Your reference is outside this map.';
      legend.append(expected, entered);
      node.append(legend);
    }
    return node;
  }

  window.musterMaps = { symbols, byId, shuffled, icon, symbolScene, symbolOptions, gridData, gridScene };
})();
