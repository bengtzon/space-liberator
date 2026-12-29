// The ten best scores with three initials.
(function (SL) {
  'use strict';
  const SIZE = 10;
  const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 .';

  // Made-up entries, so that the list is something to beat from the start.
  const DEFAULTS = Object.freeze([
    ['SKY', 60000], ['ORU', 50000], ['NOV', 42000], ['KES', 35000], ['VEX', 28000],
    ['TAU', 22000], ['LUM', 17000], ['PIX', 12000], ['ARC', 8000], ['BIT', 5000]
  ]);

  function defaults() {
    return DEFAULTS.map(([name, score]) => ({ name, score }));
  }

  function sanitize(raw) {
    if (!Array.isArray(raw)) return defaults();
    const list = raw.filter(e => e && typeof e.name === 'string' && Number.isFinite(e.score) && e.score >= 0)
      .map(e => ({ name: e.name.toUpperCase().slice(0, 3), score: Math.floor(e.score) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, SIZE);
    return list.length ? list : defaults();
  }

  function qualifies(list, score) {
    return score > 0 && (list.length < SIZE || score > list[list.length - 1].score);
  }

  // Returns the new list and where the entry ended up (-1 if it did not make it).
  function insert(list, name, score) {
    const entry = { name, score };
    let i = 0;
    while (i < list.length && list[i].score >= score) i++;
    const next = list.slice(0, i).concat([entry], list.slice(i)).slice(0, SIZE);
    return { list: next, index: next.indexOf(entry) };
  }

  SL.highscores = { SIZE, LETTERS, defaults, sanitize, qualifies, insert };
})(globalThis.SL || (globalThis.SL = {}));
