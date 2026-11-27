// Original schematic illustrations. The arrangement of symbols follows
// British Army Dress Regulations, part 9, section 2, paragraph 09.05.
(() => {
  const gold = '#d6bc77';
  const light = '#f0dca3';
  const shadow = '#957c48';
  const dark = '#494735';

  function place(drawing, x, y, scale = 1) {
    return `<g transform="translate(${x} ${y}) scale(${scale})">${drawing}</g>`;
  }

  function path(d, fill = gold, extras = '') {
    return `<path d="${d}" fill="${fill}" ${extras}/>`;
  }

  function line(d, colour = light, width = 1) {
    return `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }

  // Each arm of the braid has its own diagonal stitches, changing direction
  // at the centre seam in the same way as two lengths of sewn tape.
  function chevron() {
    const silhouette = 'M-47 -16 0 13 47 -16V-2L0 27 -47 -2Z';
    let leftWeave = '';
    for (let x = -45; x < -2; x += 2.4) {
      const y = -16 + (x + 47) * 29 / 47;
      leftWeave += line(`M${x} ${y + 1.7}l-0.9 3m0.9 1.2 -0.9 3m0.9 1.2 -0.9 2.5`, light, 0.9);
    }
    return path(silhouette, gold, `stroke="${dark}" stroke-width="1.8" stroke-linejoin="round"`) +
      leftWeave + `<g transform="scale(-1 1)">${leftWeave}</g>` +
      line('M-46 -15 0 13.4 46 -15', light, 1.1) +
      line('M-46 -3 0 25.7 46 -3', shadow, 1.2) +
      line('M0 15v9', shadow, 1);
  }

  const braid = chevron();
  function chevrons(count, centre = 72, scale = 1) {
    const first = centre - (5.5 + (count - 1) * 9) * scale;
    return Array.from({ length: count }, (_, i) => place(braid, 60, first + i * 18 * scale, scale)).join('');
  }

  // Four prominent cardinal points and shorter rays give the pip its
  // characteristic diamond silhouette. Three small crowns sit in the centre.
  function bathStar() {
    const ray = path('M0 -17 1.8 -13.6 3.2 -14 4.4 -11.5 5.9 -12 7 -9.4 9.2 -9.8 9.6 -7.4 12 -7 11.6 -5 14.2 -3.4 13.7 -2 17 0H0Z') +
      path('M0 -16.6 2.5 -9.3 0 -5.2Z', shadow) +
      line('M3 -12.5 2.1 -6.3m3.6 -4.6 -2.2 5.3M8.4 -8.7 4.5 -4.8m5.8 -1.7 -4.8 3.2m6.4 -1 -5.9 2.5', shadow, .7) +
      line('M-.3 -14.3 -.3 -7.2', light, .7);
    let rays = '';
    for (const rotation of [0, 90, 180, 270]) {
      rays += `<g transform="rotate(${rotation})">${ray}</g>`;
    }
    const tinyCrown = path('M-1.6 -.8 -.7 -.3 0 -1.4 .7 -.3 1.6 -.8 1.1 1h-2.2Z', light);
    return rays +
      `<circle r="6.7" fill="${shadow}" stroke="${light}" stroke-width=".9"/><circle r="4.7" fill="${dark}" stroke="${gold}" stroke-width=".65"/>` +
      place(tinyCrown, -1.6, -1.4) + place(tinyCrown, 1.6, -1.4) + place(tinyCrown, 0, 1.55);
  }

  function royalCrown() {
    const arch = 'M-20 6C-24 -5 -17 -12 -8 -13Q-3 -14 0 -17Q3 -14 8 -13C17 -12 24 -5 20 6';
    return path('M-18 5C-20 -3 -17 -9 -9 -10Q-3 -11 0 -14Q3 -11 9 -10C17 -9 20 -3 18 5L14 11H-14Z', dark) +
      line(arch, shadow, 4) + line(arch, light, 2.25) +
      line('M0 -16C-2 -10 -2 -4 0 2M0 -16C2 -10 2 -4 0 2', gold, 1.65) +
      path('M-20 2 -16.5 3.5 -16 7 -14 7.7 -12 2 -14.3 .5 -13.5 -1 -10.6 .6 -10 -3 -7.8 -2 -7.9 1 -5.1 .5 -4.5 2.7 -7.1 4.2 -5.8 7.7 -3.3 7.9 -.9 3.8 -3.1 1.2 -1.2 -.4 0 -3 1.2 -.4 3.1 1.2 .9 3.8 3.3 7.9 5.8 7.7 7.1 4.2 4.5 2.7 5.1 .5 7.9 1 7.8 -2 10 -3 10.6 .6 13.5 -1 14.3 .5 12 2 14 7.7 16 7 16.5 3.5 20 2 17 13Q0 18 -17 13Z') +
      line('M-16 12Q0 15.8 16 12', dark, 1.6) +
      line('M-15.5 14.2Q0 18 15.5 14.2', light, 1.1) +
      `<circle cy="-17.5" r="2.25" fill="${gold}"/>` +
      path('M-1.15 -25H1.15V-23H3.1V-21H1.15V-19H-1.15V-21H-3.1V-23H-1.15Z', light);
  }

  function laurel() {
    const leaf = path('M0 1C-3.5 -1 -3.9 -5 -2.5 -9C1 -6.2 2.5 -2.5 0 1Z') +
      line('M0 0 -2.2 -6.5', light, 0.55);
    const nodes = [
      [-6, 28, -60], [-13, 25, -49], [-19, 20, -35], [-23.5, 14, -21],
      [-26, 7, -7], [-26.5, 0, 7], [-25, -7, 20], [-21.5, -13.5, 33]
    ];
    let bough = line('M8 30C-12 32 -26 16 -26 0C-26 -7 -23 -14 -18 -19', gold, 1.6);
    for (const [x, y, angle] of nodes) {
      bough += `<g transform="translate(${x} ${y}) rotate(${angle})"><g transform="rotate(-34)">${leaf}</g><g transform="rotate(30) scale(.85)">${leaf}</g></g>`;
    }
    return bough + `<g transform="scale(-1 1)">${bough}</g>`;
  }

  const pip = bathStar();
  const crown = royalCrown();
  const wreath = laurel();
  const baton = path('M-2.4 -29h4.8v58h-4.8z', gold, `stroke="${dark}" stroke-width=".7"`) +
    line('M-.8 -25v50', light, 0.9) +
    path('M-3.4 -30h6.8v4h-6.8zM-3.4 26h6.8v4h-6.8z', light) +
    line('M-2 -22h4m-4 44h4', shadow, 1.3);
  const sword = path('M0 -33Q2 -24 2 -16L1.5 17H-1.9L-2 -17Z', light, `stroke="${dark}" stroke-width=".7"`) +
    line('M-.6 -23 -.6 15', gold, 1) +
    path('M-5.7 16.5Q-.5 18 5.5 15.7L6.5 17.6Q.2 21 -6.5 18.6Z') +
    path('M-1.6 19 1.8 18 1.4 28.5 -.5 30 -2 28Z', gold) +
    line('M4.6 17.8Q9 25 .5 29', gold, 1.4) +
    path('M-2 28h4v2.8h-4Z', light);
  const crossed = `<g transform="rotate(42)">${baton}</g><g transform="rotate(-42)">${sword}</g>`;
  const twoBatons = `<g transform="rotate(42)">${baton}</g><g transform="rotate(-42)">${baton}</g>`;

  function royalArms() {
    // A quartered shield, lion, unicorn and scroll; the small crest is
    // suggested in thread rather than reproducing the official artwork.
    const shield = path('M-12 -10H12V2C12 9 6 14 0 17C-6 14 -12 9 -12 2Z', gold, `stroke="${dark}" stroke-width="1.4"`) +
      path('M0 -8H10V1H0ZM-10 2H0V14Q-9 8 -10 2Z', shadow) +
      line('M0 -8v23m-10 -14h20', dark, 1) +
      line('M-8 -6h5m-5 3h5m5 6h5m-5 3h4', light, 1);
    const lion = path('M-28 -7 -31 -13 -29 -14 -26 -13 -26 -17 -23 -16 -22 -19 -19 -16 -16 -16 -17 -13 -13 -11 -14 -8 -19 -7 -18 -3 -15 -2 -12 -6 -10 -6 -10 -2 -15 3 -19 2 -20 8 -17 12 -14 13 -14 16 -19 15 -24 11 -25 6 -27 11 -25 16 -20 17 -20 19 -28 18 -31 11 -29 6 -28 1Z') +
      line('M-28 5C-37 4 -37 -2 -33 -8Q-30 -12 -33 -15', gold, 2) +
      path('M-33 -12Q-38 -14 -35 -20Q-35 -17 -32 -17Q-30 -14 -33 -12Z') +
      line('M-24 -12 -26 -9m3 -1 -2 5m7 -7 1 .2', dark, 1);
    const unicorn = path('M27 -8 29 -11 27 -15 25 -14 23 -19 22 -15 20 -14 15 -22 17.5 -13 13 -10 13.5 -8 19 -8 20 -5 18 -2 15 -1 12 -5 10 -5 10 -2 15 3 20 1 22 7 18 12 15 13 15 15.5 19 15 25 10 26 6 28 11 26 16 22 17 22 19 29 18 32 11 29 4 30 0Z') +
      line('M29 5C35 4 36 -2 35 -6Q35 -9 38 -11', gold, 2) +
      line('M24 -12l3 2m-2 0 3 3m-9 -4h.8M21 -5l4 1', dark, 1);
    const scroll = path('M-30 20Q-25 23 -18 20Q0 28 18 20Q25 23 30 19L28 25 22 24Q0 34 -22 24L-28 25Z') +
      line('M-17 23.4Q0 30.5 17 23.4', shadow, 1.2);
    return lion + unicorn + shield + place(crown, 0, -17, .48) + scroll;
  }

  const stripe = path('M-39 -5h78V5h-78Z', '#e5dfc9', `stroke="${dark}" stroke-width="1"`) +
    line('M-38 -3.2h76m-76 6.4h76', '#b7ad91', .8);
  const pictures = new Map([
    ['private', ''],
    ['lance-corporal', chevrons(1)],
    ['corporal', chevrons(2)],
    ['sergeant', chevrons(3)],
    ['staff-sergeant', place(crown, 60, 46, 0.85) + chevrons(3, 89, .92)],
    ['warrant-officer-class-two', place(wreath, 60, 66, 1.27) + place(crown, 60, 69, .88)],
    ['warrant-officer-class-one', place(royalArms(), 60, 72, 1.34)],
    ['officer-cadet', place(stripe, 60, 72)],
    ['second-lieutenant', place(pip, 60, 72, 1.29)],
    ['lieutenant', place(pip, 60, 52, 1.03) + place(pip, 60, 92, 1.03)],
    ['captain', place(pip, 60, 37, .92) + place(pip, 60, 72, .92) + place(pip, 60, 107, .92)],
    ['major', place(crown, 60, 77, 1.48)],
    ['lieutenant-colonel', place(crown, 60, 55, 1.06) + place(pip, 60, 94, 1.03)],
    ['colonel', place(crown, 60, 40, .94) + place(pip, 60, 77, .89) + place(pip, 60, 109, .89)],
    ['brigadier', place(crown, 60, 43, 1.02) + place(pip, 60, 78, .82) + place(pip, 45, 106, .82) + place(pip, 75, 106, .82)],
    ['major-general', place(pip, 60, 47, 1.03) + place(crossed, 60, 88, 1.18)],
    ['lieutenant-general', place(crown, 60, 48, 1.04) + place(crossed, 60, 90, 1.17)],
    ['general', place(crown, 60, 34, .9) + place(pip, 60, 66, .82) + place(crossed, 60, 100, 1.04)],
    ['field-marshal', place(crown, 60, 39, .98) + place(wreath, 60, 81, 1.22) + place(twoBatons, 60, 85, .86)]
  ]);

  window.rankInsignia = function rankInsignia(id) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 144" aria-hidden="true" focusable="false">${pictures.get(id) || ''}</svg>`;
  };
})();
