// Packing tables in Annex A, pages 2–3 (PDF pages 8–9). The November letter encloses the September annex.
(() => {
  'use strict';

  const pdf = 'https://bootcampmilitaryfitnessinstitute.com/wp-content/uploads/2014/01/joining-instructions-atc-pirbright-se-je-2013-11-07.pdf';

  function pack(name, detail, icon, aliases = []) {
    return { name, detail, icon, aliases, practice: true };
  }

  function reference(name, detail, status) {
    return { name, detail, status, practice: false };
  }

  window.pirbrightKit = {
    title: 'Pirbright joining list (2013)',
    source: pdf + '#page=8',
    documents: pdf + '#page=7',
    groups: [
      {
        title: 'Clothing',
        items: [
          pack('Smart civilian outfit', 'One outfit. The list gives a suit or jacket, collared shirt, tie, smart trousers and shoes for men. For women it lists a smart skirt or trousers, shirt or blouse, and shoes.', 'clothes', ['smart clothes', 'smart civilian clothes', 'smart outfit', '1 smart outfit']),
          pack('Casual civilian outfit', 'One change of civilian clothes for time off.', 'clothes', ['casual clothes', 'casual civilian clothes', 'casual outfit', '1 casual outfit']),
          pack('Underwear', 'Enough for seven days. The women’s entry specifies briefs and sports bras for physical training.', 'underwear', ['underpants', '7 days of underwear']),
          pack('Personal socks', 'Five pairs for use out of uniform.', 'socks', ['socks', '5 pairs of socks', '5 pairs of personal socks', '5 pairs socks']),
          reference('Natural tan tights', 'Listed for women in this edition.', 'If applicable'),
          pack('Nightwear', 'For a shared room.', 'clothes', ['pyjamas', 'pajamas', 'sleepwear', 'pjs']),
          pack('Outdoor coat', 'Choose a coat that is both warm and waterproof.', 'coat', ['coat', 'warm waterproof coat', 'warm and waterproof outdoor coat', 'waterproof coat']),
          pack('Shower footwear', 'Flip-flops are the example given.', 'flip-flops', ['flip flops', 'shower shoes', 'shower sandals']),
          reference('Sports kit', 'T-shirt, shorts, socks and trainers. The 2013 list only asks for these after a significant previous injury or an injury since the selection centre.', 'If applicable')
        ]
      },
      {
        title: 'Wash kit',
        items: [
          reference('Shaving kit', 'Razor with shaving foam or gel, as appropriate.', 'If applicable'),
          reference('Shower gel or soap', 'Listed for men in this edition. A soap dish accompanies bar soap.', 'If applicable'),
          pack('Toothbrush', 'Listed together with toothpaste.', 'toothbrush', ['tooth brush']),
          pack('Toothpaste', 'Listed together with a toothbrush.', 'wash-kit', ['tooth paste']),
          pack('Deodorant', '', 'deodorant', ['antiperspirant']),
          pack('Bath towels', 'Two bath towels.', 'towel', ['bath towel', '2 bath towels', '2 x bath towels']),
          pack('Hand towel', 'One hand towel.', 'towel', ['hand towels', '1 hand towel', '1 x hand towel']),
          reference('Sanitary products', 'Listed for women in this edition.', 'If applicable'),
          reference('Hair nets, bands and slides', 'The women’s entry asks for accessories that match the wearer’s hair colour.', 'If applicable')
        ]
      },
      {
        title: 'Swimming kit',
        items: [
          pack('Swimwear', 'Plain black or blue. The list specifies trunks for men and a one-piece swimming costume for women. It excludes swimming shorts.', 'swimwear', ['swimming trunks', 'swim trunks', 'trunks', 'swimming costume', 'one piece swimsuit', 'swimsuit', 'swimming kit'])
        ]
      },
      {
        title: 'General kit',
        items: [
          pack('Spending money', 'The 2013 cash limit was £120.', 'cash', ['cash', 'money']),
          pack('Boot cleaning kit', 'Two brushes plus Kiwi polish in three finishes. The list gives one black, two mid-tan and one tin of Parade Gloss.', 'brush', ['boot care kit', 'boot polishing kit', 'boot polish and brushes']),
          pack('Boot polishing cloth', 'The annex names a Selvyt cloth for polishing footwear.', 'towel', ['selvyt', 'selvyt cloth', 'polishing cloth', 'bulling cloth']),
          pack('Sewing kit', 'Needles and safety pins, with thread in black, white and khaki.', 'sewing-kit', ['sewing set']),
          pack('Coat hangers', 'Twenty wooden hangers.', 'hanger', ['hangers', 'wooden hangers', '20 coat hangers', '20 wooden coat hangers', '20 wooden hangers']),
          pack('Small torch', 'The preferred type in the annex is a head torch with a red filter.', 'torch', ['torch', 'head torch', 'headlamp', 'flashlight']),
          pack('Black ballpoint pens', 'The annex lists black biros alongside a permanent marker.', 'pen', ['pens', 'ballpoint pens', 'black pens', 'black biro', 'black biros', 'biro', 'biros']),
          pack('Black permanent marker', 'Listed alongside the ballpoint pens.', 'marker', ['permanent marker', 'marker pen', 'marker', 'black marker']),
          pack('Padlocks', 'Eight, roughly 4 cm square. The shackle diameter limit was 1 cm. Key-operated locks were preferred.', 'lock', ['padlock', '8 padlocks', 'locks']),
          pack('Tent pegs', 'Ten basic pegs.', 'pegs', ['tent peg', 'pegs', '10 tent pegs']),
          pack('Bungees', 'Ten dark green elastic cords, each about 30 cm long.', 'bungee', ['bungee cords', 'elasticated bungees', 'elasticised bungees', '10 bungees', '10 bungee cords']),
          pack('Trouser twisters', 'Two pairs of elastic ties to hold trouser bottoms at the boot.', 'twisters', ['twisters', 'trouser twists', 'boot twisters', '2 pairs of twisters', '2 pairs of trouser twisters']),
          pack('Wristwatch', '', 'watch', ['watch', 'wrist watch'])
        ]
      },
      {
        title: 'Optional extras',
        items: [
          reference('Letter-writing supplies', 'Paper, envelopes and stamps.', 'Optional'),
          reference('Personal keepsakes', 'Photographs are the example given.', 'Optional'),
          reference('Mobile phone', '', 'Optional'),
          reference('Swimming goggles', '', 'Optional')
        ]
      },
      {
        title: 'Leave at home',
        items: [
          reference('Bed linen', '', 'Leave at home'),
          reference('Blankets', '', 'Leave at home'),
          reference('Pillows', '', 'Leave at home'),
          reference('Duvet', '', 'Leave at home'),
          reference('Ironing board', '', 'Leave at home')
        ]
      },
      {
        title: 'Issued kit',
        items: [
          reference('Uniform', 'The centre supplied recruits with their uniforms.', 'Issued'),
          reference('Uniform and PT socks', 'The centre issued socks for uniform and physical training. The five personal pairs were a separate entry.', 'Issued')
        ]
      }
    ]
  };
})();
