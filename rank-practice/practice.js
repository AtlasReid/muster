(() => {
  'use strict';

  const roundLength = 6;
  const emptyRecord = { attempts: 0, correct: 0, streak: 0, lastSeen: 0 };

  function recordFor(stats, id) {
    const entry = stats?.[id];
    if (!entry || !Number.isSafeInteger(entry.attempts) || entry.attempts < 1 ||
        !Number.isSafeInteger(entry.correct) || entry.correct < 0 || entry.correct > entry.attempts) {
      return emptyRecord;
    }
    return {
      attempts: entry.attempts,
      correct: entry.correct,
      streak: Number.isSafeInteger(entry.streak) ? Math.max(0, Math.min(entry.correct, entry.streak)) : 0,
      lastSeen: Number.isFinite(entry.lastSeen) ? entry.lastSeen : 0,
    };
  }

  function recordAnswer(stats, rankId, correct) {
    const previous = recordFor(stats, rankId);
    return {
      ...stats,
      [rankId]: {
        attempts: previous.attempts + 1,
        correct: previous.correct + (correct ? 1 : 0),
        streak: correct ? previous.streak + 1 : 0,
        lastSeen: Date.now(),
      },
    };
  }

  function needsReview(stats, rankId) {
    const entry = recordFor(stats, rankId);
    return entry.correct < entry.attempts && entry.streak < 2;
  }

  function shuffled(values) {
    const result = [...values];
    for (let index = result.length - 1; index > 0; index--) {
      const other = Math.floor(Math.random() * (index + 1));
      [result[index], result[other]] = [result[other], result[index]];
    }
    return result;
  }

  function choicesFor(ranks, answer) {
    const track = ranks.filter(rank => rank.group === answer.group);
    const position = track.indexOf(answer);
    const neighbours = shuffled(track.filter(rank => rank !== answer))
      .sort((a, b) => Math.abs(track.indexOf(a) - position) - Math.abs(track.indexOf(b) - position));
    const others = [
      ...neighbours.slice(0, 2),
      ...shuffled(neighbours.slice(2)),
      ...shuffled(ranks.filter(rank => rank.group !== answer.group)),
    ];
    return shuffled([answer.id, ...others.slice(0, 3).map(rank => rank.id)]);
  }

  function selectCards(items, stats, options, firstId) {
    const pool = shuffled(items);
    const missed = pool.filter(rank => needsReview(stats, rank.id));
    const unseen = pool.filter(rank => !recordFor(stats, rank.id).attempts);
    const familiar = pool.filter(rank => recordFor(stats, rank.id).attempts && !needsReview(stats, rank.id));
    const leastRecentlySeen = (a, b) => recordFor(stats, a.id).lastSeen - recordFor(stats, b.id).lastSeen;
    missed.sort(leastRecentlySeen);
    familiar.sort(leastRecentlySeen);

    // Reserve space for new ranks even if the learner has a long review queue.
    const candidates = options.reviewOnly ? missed : [
      ...missed.slice(0, 3), ...unseen, ...missed.slice(3), ...familiar,
    ];
    const first = !options.reviewOnly && pool.length === unseen.length
      ? pool.find(rank => rank.id === firstId)
      : null;
    const rest = candidates.filter(rank => rank !== first).slice(0, roundLength - (first ? 1 : 0));
    const selected = shuffled(rest);
    if (first) selected.unshift(first);
    return selected;
  }

  function createRound(ranks, group, stats, options = {}) {
    const pool = ranks.filter(rank => group === 'All' || rank.group === group);
    const selected = selectCards(pool, stats, options, group === 'Soldier' ? 'corporal' : null);
    return selected.map(rank => ({ id: rank.id, choices: choicesFor(ranks, rank) }));
  }

  function titleKey(label) {
    return label.toLowerCase().replaceAll('serjeant', 'sergeant').replace(/[^a-z0-9]/g, '');
  }

  function titleChoices(items, scopedItems, answer) {
    // A unit can use more than one title at a level. None of its other
    // accepted answers or spelling variants should be marked as a miss.
    const used = new Set(items.filter(item => item.unit === answer.unit && item.rankId === answer.rankId)
      .map(item => titleKey(item.title)));
    // Contrast equivalents first. For levels with few distinct titles, use
    // other names from the target regiment before drawing from the full deck.
    const priority = item => item.rankId === answer.rankId ? 2 : Number(item.unit === answer.unit);
    const options = [answer.id];
    function addAlternatives(pool) {
      const alternatives = shuffled(pool).sort((a, b) => priority(b) - priority(a));
      for (const item of alternatives) {
        const key = titleKey(item.title);
        if (used.has(key)) continue;
        options.push(item.id);
        used.add(key);
        if (options.length === 4) break;
      }
    }
    addAlternatives(scopedItems);
    if (options.length === 1) addAlternatives(items);
    return shuffled(options);
  }

  function createTitleRound(items, stats, options = {}) {
    const scopedItems = options.scopedItems ?? items;
    const pool = options.rankId ? scopedItems.filter(item => item.rankId === options.rankId) : scopedItems;
    return selectCards(pool, stats, options, 'ra-corporal')
      .map(item => ({ id: item.id, choices: titleChoices(items, scopedItems, item) }));
  }

  window.RankPractice = { createRound, createTitleRound, recordAnswer, needsReview };
})();
