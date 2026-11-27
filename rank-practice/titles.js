(() => {
  'use strict';

  function source(label, url) { return { label, url }; }
  const regulations = source('Army Regulations · ranks and appointments, §§9.169–9.172', 'https://assets.publishing.service.gov.uk/media/5d5aaa46e5274a07640aefc7/The_Queen_s_Regulations_for_the_Army_1975.pdf#page=359');
  const equivalents = source('King’s Regulations for the Royal Navy · Army equivalents, annex 3A', 'https://sccd.royalnavy.mod.uk/-/media/rnweb/footer-pages-documents-and-images/brd_2.pdf');
  const careers = source('British Army · career progression', 'https://jobs.army.mod.uk/regular-army/what-you-get/career-opportunities/');
  const armyRanks = source('British Army · rank structure', 'https://www.army.mod.uk/learn-and-explore/ranks/');
  const honours25 = source('British Army · 2025 Birthday Honours', 'https://www.army.mod.uk/news/medals-and-commendations-in-the-birthday-honours-list-2025/');
  const honours26 = source('British Army · 2026 Birthday Honours', 'https://www.army.mod.uk/news/medals-and-commendations-in-the-birthday-honours-list-2026/');
  const guards = source('Grenadier Guards · privileges and customs', 'https://www.grengds.com/regimental-history/privileges-and-customs/');
  const household = source('Army Regulations · Household Division, chapter 2, annex A, §51', 'https://assets.publishing.service.gov.uk/media/5d5aaa46e5274a07640aefc7/The_Queen_s_Regulations_for_the_Army_1975.pdf#page=33');
  const cavalry = source('British Army · Household Cavalry Regiment', 'https://www.army.mod.uk/learn-and-explore/about-the-army/corps-regiments-and-units/royal-armoured-corps/household-cavalry-regiment/');
  const rifles = source('The Rifles Museum · regimental traditions', 'https://riflemansmuseum.co.uk/traditions');
  const welsh = source('Royal Welsh · regimental handbook, section 7', 'https://www.theroyalwelsh.co.uk/_files/ugd/0795fc_2a5c9e4ad9044280bfc91f0bc3a69edc.pdf#page=70');
  const gurkhas = source('Gurkha Brigade Association · 1 Royal Gurkha Rifles', 'https://www.gurkhabde.com/news/1-rgr-and-nepali-army-gold-cambrian-patrol/');
  const artyAppointments = source('British Army · Royal Artillery warrant officer appointments', 'https://www.army.mod.uk/news/army-gun-salutes-herald-proclamation-of-the-new-king/');
  const cornet = source('Royal Household · the regimental title Cornet', 'https://www.royal.uk/prince-william-serve-attachment-royal-navy-and-royal-air-force-2008');
  const ensign = source('Royal Household · the Ensign of the Coldstream Guards colour party', 'https://www.royal.uk/news-and-activity/2025-06-13/an-address-by-the-king-at-the-presentation-of-new-colours-to-the');

  // Each question identifies one level and a unit precise enough for one title.
  function entry(id, rankId, unit, title, note, ...sources) {
    return { id, rankId, unit, title, note, sources };
  }
  const items = [
    entry('ra-private', 'private', 'Royal Artillery', 'Gunner', 'A Gunner becomes a Lance Bombardier, then a Bombardier.', careers, equivalents),
    entry('anglian-private', 'private', 'Royal Anglian Regiment', 'Private', 'This infantry regiment uses the standard title Private. Other infantry regiments have their own names at this level.', honours26),
    entry('cavalry-private', 'private', 'Household Cavalry', 'Trooper', 'Trooper is a cavalry title at the same level as Gunner in the artillery.', cavalry, regulations),
    entry('re-private', 'private', 'Royal Engineers', 'Sapper', 'A Sapper in the Royal Engineers and a Gunner in the Royal Artillery hold the same rank.', careers),
    entry('signals-private', 'private', 'Royal Corps of Signals', 'Signaller', 'The rank title echoes the corps name. Signaller is written with two l’s.', honours26, regulations),
    entry('guards-private', 'private', 'Grenadier Guards', 'Guardsman', 'Guardsman is the Foot Guards title at Private level.', guards),
    entry('rrf-private', 'private', 'Royal Regiment of Fusiliers', 'Fusilier', 'The singular of Fusiliers gives the title for one soldier at this level.', source('Ministry of Defence · rank and regiment of Fusilier Shaun Bush', 'https://www.gov.uk/government/fatalities/fusilier-shaun-bush-dies-of-wounds-sustained-in-afghanistan'), regulations),
    entry('welsh-private', 'private', 'Royal Welsh (rifle company)', 'Fusilier', 'In the Royal Welsh, a Fusilier serving in the Corps of Drums uses the title Drummer.', welsh),
    entry('welsh-drums-private', 'private', 'Royal Welsh · Corps of Drums', 'Drummer', 'The regimental handbook gives a Fusilier employed in the Corps of Drums the title Drummer.', welsh),
    entry('scots2-private', 'private', 'Royal Highland Fusiliers (2 SCOTS)', 'Fusilier', 'The 2nd Battalion of the Royal Regiment of Scotland carries the Royal Highland Fusiliers tradition.', source('British Army · a Fusilier in 2 SCOTS', 'https://www.army.mod.uk/news/fife-soldier-deploys-on-major-military-exercise-in-estonia/')),
    entry('scots4-private', 'private', 'The Highlanders (4 SCOTS)', 'Highlander', 'The battalion number helps. A Highlander serves in 4 SCOTS and a Fusilier in 2 SCOTS.', source('British Army · a Highlander in 4 SCOTS', 'https://www.army.mod.uk/news/scottish-infantry-display-live-firing-skills-ready-for-nato-deployment/')),
    entry('lancs-private', 'private', 'Duke of Lancaster’s Regiment', 'Kingsman', 'One soldier is a Kingsman. The plural is Kingsmen.', source('British Army · Kingsmen of the Duke of Lancaster’s Regiment', 'https://www.army.mod.uk/news/kingsmen-begin-key-nato-role/'), regulations),
    entry('rifles-private', 'private', 'The Rifles', 'Rifleman', 'The Rifles use Rifleman at Private level and keep the traditional spelling Serjeant higher up.', rifles),
    entry('gurkha-private', 'private', 'Royal Gurkha Rifles', 'Rifleman', 'Both the Royal Gurkha Rifles and The Rifles use Rifleman at this level.', gurkhas),
    entry('irish-private', 'private', 'Royal Irish Regiment', 'Ranger', 'The title Ranger belongs to the Royal Irish regimental tradition.', source('British Army · Soldier, July 2022, clarification on Ranger titles', 'https://soldier.army.mod.uk/media/1k2o4hhe/soldier-jul-2022.pdf')),
    entry('aac-private', 'private', 'Army Air Corps', 'Airtrooper', 'Add Air to the cavalry title Trooper and write the title as one word.', source('British Army · an Airtrooper in the Army Air Corps', 'https://www.army.mod.uk/news/fifth-generation-soldier-loving-army-life/'), regulations),
    entry('reme-private', 'private', 'Royal Electrical and Mechanical Engineers', 'Craftsman', 'REME uses Craftsman. The Royal Engineers use Sapper at the same level.', source('British Army · Craftsman in REME', 'https://www.army.mod.uk/news/former-infantry-soldier-paid-to-learn-new-trade-in-army/'), regulations),
    entry('music-private', 'private', 'Royal Corps of Army Music', 'Musician', 'Musician is the Private-level title for this corps.', source('British Army · Royal Corps of Army Music', 'https://jobs.army.mod.uk/roles/royal-corps-of-army-music/musician/'), regulations),

    entry('ra-lance-corporal', 'lance-corporal', 'Royal Artillery', 'Lance Bombardier', 'The artillery keeps Lance for this first step above Gunner. Drop Lance at the next promotion.', equivalents, honours26),
    entry('welsh-lance-corporal', 'lance-corporal', 'Royal Welsh', 'Lance Corporal', 'The Royal Welsh go from Fusilier to Lance Corporal, then Corporal.', welsh),
    entry('ra-corporal', 'corporal', 'Royal Artillery', 'Bombardier', 'A Bombardier in the artillery is at the same level as a Corporal in the Royal Welsh. Lance Bombardier is one step below.', equivalents, welsh),
    entry('welsh-corporal', 'corporal', 'Royal Welsh', 'Corporal', 'The Royal Welsh use Corporal at the level the artillery calls Bombardier.', welsh, equivalents),
    entry('guards-corporal', 'corporal', 'Foot Guards', 'Lance Sergeant', 'On promotion to Corporal, a Foot Guards soldier is appointed Lance Sergeant. The substantive rank is Corporal.', guards, household),
    entry('cavalry-corporal', 'corporal', 'Household Cavalry', 'Lance Corporal of Horse', 'Lance Corporal of Horse is the appointment on promotion to full Corporal in the Household Cavalry.', household),

    entry('ra-sergeant', 'sergeant', 'Royal Artillery', 'Sergeant', 'The next title above Bombardier is Sergeant.', honours25, equivalents),
    entry('cavalry-sergeant', 'sergeant', 'Household Cavalry', 'Corporal of Horse', 'Dropping Lance from Lance Corporal of Horse takes the title up to Sergeant level.', regulations, equivalents),
    entry('rifles-sergeant', 'sergeant', 'The Rifles', 'Serjeant', 'The Rifles keep the traditional j in Serjeant. The Royal Gurkha Rifles use Sergeant.', rifles, gurkhas),
    entry('gurkha-sergeant', 'sergeant', 'Royal Gurkha Rifles', 'Sergeant', 'The Royal Gurkha Rifles spell Sergeant with a g. The Rifles spell Serjeant with a j.', gurkhas, rifles),

    entry('ra-staff-sergeant', 'staff-sergeant', 'Royal Artillery', 'Staff Sergeant', 'Above Sergeant, the artillery uses Staff Sergeant. The usual infantry title at that level is Colour Sergeant.', honours25, armyRanks),
    entry('welsh-staff-sergeant', 'staff-sergeant', 'Royal Welsh', 'Colour Sergeant', 'The Royal Welsh use the infantry title Colour Sergeant at Staff Sergeant level.', welsh, armyRanks),
    entry('rifles-staff-sergeant', 'staff-sergeant', 'The Rifles', 'Colour Serjeant', 'The Rifles retain the j from Serjeant when they add Colour.', honours25),
    entry('cavalry-staff-sergeant', 'staff-sergeant', 'Household Cavalry', 'Staff Corporal', 'Staff stays in the title. The Household Cavalry uses Corporal where the standard title uses Sergeant.', regulations),
    entry('gurkha-staff-sergeant', 'staff-sergeant', 'Royal Gurkha Rifles', 'Colour Sergeant', 'The Royal Gurkha Rifles use the infantry title Colour Sergeant, spelled with a g.', gurkhas, armyRanks),

    entry('blues-second-lieutenant', 'second-lieutenant', 'The Blues and Royals', 'Cornet', 'Cornet is the traditional regimental title used for a Second Lieutenant in the Blues and Royals.', cornet, source('Household Cavalry Museum · collection guide', 'https://householdcavalry.co.uk/app/uploads/sites/2/2025/03/HHC-Large-Text-Guide-Web.pdf'))
  ];

  // Holding one of these jobs depends on appointment as well as rank.
  // They belong in the study material, outside the single-answer question pool.
  const studyNotes = {
    'corporal': {
      note: 'In the Foot Guards and Household Cavalry the titles shown here are appointments made on promotion to Corporal. Their badges can also differ from the standard Army pattern.',
      sources: [household, guards]
    },
    'warrant-officer-class-two': {
      note: 'WO2 is the rank. A WO2 can hold an appointment such as Company Sergeant Major in the infantry, Battery Sergeant Major in the Royal Artillery, or Squadron Corporal Major in the Household Cavalry.',
      sources: [regulations, artyAppointments, equivalents]
    },
    'warrant-officer-class-one': {
      note: 'WO1 is the rank. Examples of appointments include Regimental Sergeant Major in the infantry or artillery, and Regimental Corporal Major in the Household Cavalry. Master Gunner is another Royal Artillery appointment.',
      sources: [regulations, artyAppointments, equivalents]
    },
    'second-lieutenant': {
      note: 'The Army rank on commissioning is Second Lieutenant. Cornet is a traditional regimental title.',
      sources: [armyRanks, cornet]
    },
    'lieutenant': {
      note: 'In a Foot Guards colour party, Ensign can refer to the officer carrying the Colour. The Coldstream Guards’ Ensign in 2025 held the rank of Lieutenant.',
      sources: [ensign]
    }
  };

  // The picker names a regiment or corps. Each question retains the exact
  // battalion or appointment where its title applies.
  const parentUnits = new Map([
    ['Royal Welsh (rifle company)', 'Royal Welsh'],
    ['Royal Welsh · Corps of Drums', 'Royal Welsh'],
    ['Grenadier Guards', 'Foot Guards'],
    ['The Blues and Royals', 'Household Cavalry'],
    ['Royal Highland Fusiliers (2 SCOTS)', 'Royal Regiment of Scotland'],
    ['The Highlanders (4 SCOTS)', 'Royal Regiment of Scotland']
  ]);
  const scopeOf = item => parentUnits.get(item.unit) || item.unit;
  const scopes = [...new Set(items.map(scopeOf))].sort((a, b) => a.localeCompare(b, 'en-GB'));

  function compare(rankId, scope) {
    const rows = items.filter(item => item.rankId === rankId && (!scope || scope.includes(scopeOf(item))));
    let extra = studyNotes[rankId];
    if (scope && !rows.length) extra = null;
    if (scope && rankId === 'corporal' && !scope.some(unit => ['Foot Guards', 'Household Cavalry'].includes(unit))) extra = null;
    if (!rows.length && !extra) return '';
    const sources = new Map();
    for (const ref of [...rows.flatMap(item => item.sources), ...(extra?.sources || [])]) {
      sources.set(ref.url, ref.label);
    }
    const table = rows.length ? `<table class="compare-table" aria-label="Equivalent titles at this rank">
      <thead><tr><th scope="col">Regiment or corps</th><th scope="col">Title used</th></tr></thead>
      <tbody>${rows.map(item => `<tr><th scope="row">${item.unit}</th><td>${item.title}</td></tr>`).join('')}</tbody></table>` : '';
    return `${table}${extra ? `<p>${extra.note}</p>` : ''}
      <details class="title-sources"><summary><svg class="icon disclosure-icon" aria-hidden="true"><use href="#down"/></svg>Sources for these names</summary>
      <ul>${Array.from(sources, ([url, label]) => `<li><a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a></li>`).join('')}</ul></details>`;
  }
  window.ArmyTitles = { items, compare, scopeOf, scopes };
})();
