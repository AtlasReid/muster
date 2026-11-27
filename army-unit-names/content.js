(() => {
  'use strict';

  const organisation = { label: 'National Army Museum guide to British Army organisation', url: 'https://www.nam.ac.uk/explore/army-organisation' };
  const branches = {
    infantry: {
      name: 'Infantry', inBranch: 'the infantry',
      terms: ['Platoon', 'Company', 'Battalion'],
      cues: ['an infantry platoon', 'an infantry company', 'an infantry battalion'],
      study: [
        'What is the usual name for the group of sections within an infantry company?',
        'What is the usual name for a group of platoons within an infantry battalion?',
        'An infantry regiment can have several units made up of companies. What is each such unit called?'
      ],
      notes: [
        'Companies in 1st Battalion, The Royal Anglian Regiment include platoons. A platoon sits one level below its company.',
        'B (Suffolk) Company is one of the companies in 1st Battalion, The Royal Anglian Regiment.',
        'The battalion groups the companies. Its full name can also include the name of the regiment it belongs to, as in 1st Battalion, The Royal Anglian Regiment.'
      ],
      source: { label: 'British Army on the 1st Battalion, The Royal Anglian Regiment', url: 'https://www.army.mod.uk/news/the-vikings-hone-infantry-skills-in-challenging-environment/' }
    },
    artillery: {
      name: 'Royal Artillery', inBranch: 'the Royal Artillery',
      terms: ['Troop', 'Battery', 'Regiment'],
      cues: ['a Royal Artillery troop', 'a Royal Artillery battery', 'an artillery regiment'],
      study: [
        'Which smaller element would you usually find within an artillery battery?',
        'What is the usual name for a sub-unit made up of troops within an artillery regiment?',
        'What is the usual name for the unit that groups artillery batteries?'
      ],
      notes: [
        'C Troop belongs to 211 (South Wales) Battery. Here, “troop” names a particular group within the battery.',
        '211 (South Wales) Battery belongs to 104th Regiment Royal Artillery. The battery groups troops within the regiment.',
        '104th Regiment Royal Artillery is one regiment within the wider Royal Regiment of Artillery. It includes 211 and 266 Batteries.'
      ],
      source: { label: 'British Army on 104th Regiment Royal Artillery', url: 'https://www.army.mod.uk/learn-and-explore/about-the-army/corps-regiments-and-units/royal-artillery/104th-regiment-royal-artillery/' }
    },
    cavalry: {
      name: 'Cavalry', inBranch: 'the cavalry',
      terms: ['Troop', 'Squadron', 'Regiment'],
      cues: ['a cavalry troop', 'a cavalry squadron', 'a cavalry regiment'],
      study: [
        'What is the usual name for a smaller group within a cavalry squadron?',
        'What is the usual name for a group of troops within a cavalry regiment?',
        'What is the usual name for the cavalry unit that groups squadrons?'
      ],
      notes: [
        'Agagia Troop belongs to A Squadron of the Royal Wessex Yeomanry. A troop sits one level below its squadron.',
        'The Royal Wessex Yeomanry groups its troops into squadrons. A Squadron includes Agagia Troop.',
        'The Royal Wessex Yeomanry is an armoured regiment. Its component sub-units are squadrons.'
      ],
      source: { label: 'British Army on the Royal Wessex Yeomanry', url: 'https://www.army.mod.uk/learn-and-explore/about-the-army/corps-regiments-and-units/royal-armoured-corps/royal-wessex-yeomanry/' }
    }
  };

  const levels = ['Smaller element', 'Sub-unit', 'Unit'];
  function comparisonSet(branchIds, label) {
    const cards = [];
    levels.forEach((level, index) => {
      for (const targetId of branchIds) {
        const target = branches[targetId];
        for (const otherId of branchIds) {
          if (otherId === targetId) continue;
          const other = branches[otherId];
          const answer = target.terms[index];
          const prompt = other.terms[index] === answer ? target.study[index]
            : `What name does ${target.inBranch} usually use at the same level as ${other.cues[index]}?`;
          cards.push({
            id: `${otherId}-to-${targetId}-${index}`,
            roundGroup: `${targetId}-${index}`,
            front: `${target.name} (${level.toLowerCase()})`,
            prompt, answer, studyPrompt: target.study[index], detail: target.notes[index], source: target.source
          });
        }
      }
    });
    return { id: branchIds.join('-'), label, branchIds, cards, listSource: organisation };
  }

  const sets = [
    comparisonSet(['infantry', 'artillery'], 'Infantry and Royal Artillery'),
    comparisonSet(['infantry', 'cavalry'], 'Infantry and cavalry'),
    comparisonSet(['artillery', 'cavalry'], 'Royal Artillery and cavalry'),
    comparisonSet(['infantry', 'artillery', 'cavalry'], 'All three branches')
  ];
  window.musterDeck = {
    id: 'army-unit-names', title: 'Army Unit Names', sets, choiceInstruction: '',
    resetNotice: 'Army Unit Names progress reset.'
  };

  document.addEventListener('DOMContentLoaded', () => {
    const scope = document.getElementById('game-set');
    const table = document.getElementById('unit-table');
    function updateTable() {
      const selected = sets.find(set => set.id === scope.value);
      const head = document.createElement('thead');
      const body = document.createElement('tbody');
      const heading = head.insertRow();
      const rows = levels.map(() => body.insertRow());
      for (const id of selected.branchIds) {
        const branch = branches[id];
        const th = document.createElement('th');
        th.scope = 'col';
        th.textContent = branch.name;
        heading.append(th);
        branch.terms.forEach((term, index) => { rows[index].insertCell().textContent = term; });
      }
      table.replaceChildren(table.caption, head, body);
    }
    updateTable();
    scope.addEventListener('change', updateTable);
  });
})();
