(() => {
  // Standard code words from NATO. The short words are original practice prompts.
  const rows = [
    ['Alfa', 'ANT'],
    ['Bravo', 'BUS'],
    ['Charlie', 'CUP'],
    ['Delta', 'DAY'],
    ['Echo', 'ELM'],
    ['Foxtrot', 'FIG'],
    ['Golf', 'GEM'],
    ['Hotel', 'HAT'],
    ['India', 'INK'],
    ['Juliett', 'JAR'],
    ['Kilo', 'KEY'],
    ['Lima', 'LOG'],
    ['Mike', 'MUG'],
    ['November', 'NET'],
    ['Oscar', 'OAK'],
    ['Papa', 'PEN'],
    ['Quebec', 'QUIZ'],
    ['Romeo', 'RUG'],
    ['Sierra', 'SUN'],
    ['Tango', 'TEA'],
    ['Uniform', 'URN'],
    ['Victor', 'VAN'],
    ['Whiskey', 'WEB'],
    ['X-ray', 'BOX'],
    ['Yankee', 'YAM'],
    ['Zulu', 'ZIP']
  ];
  const codeWords = new Map(rows.map(([word]) => [word[0], word]));
  const spellingTips = {
    A: 'Alfa is spelled with an f.',
    J: 'Juliett ends in two t’s.',
    W: 'Whiskey includes an e.',
    X: 'X-ray has a hyphen.'
  };

  const cards = rows.map(([word, example]) => {
    const letter = word[0];
    const spelledExample = Array.from(example, character => codeWords.get(character)).join(', ');
    const exampleDetail = `Spell ${example} aloud. ${spelledExample}.`;
    return {
      id: `letter-${letter.toLowerCase()}`,
      prompt: 'Which code word represents this letter?',
      answer: word,
      front: letter,
      back: word,
      detail: spellingTips[letter] ? `${spellingTips[letter]} ${exampleDetail}` : exampleDetail
    };
  });

  window.musterDeck = {
    id: 'alphabet',
    title: 'Spelling Alphabet',
    description: 'Learn the 26 NATO code words, then recall the word for each letter.',
    source: {
      label: 'NATO phonetic alphabet',
      url: 'https://www.nato.int/en/about-us/nato-history/history-by-theme/symbols-of-nato/nato-phonetic-alphabet'
    },
    sets: [
      { id: 'letters', label: 'Letter to word', cards }
    ]
  };
})();
