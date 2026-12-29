// The ten best scores with three initials.
(function (SL) {
  'use strict';
  const SIZE = 10;
  const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 .';

  // Scores count differently since 1.2.0, so the list has a name of its own in storage.
  // The list of earlier versions is left as it was.
  const KEY = 'scores2';
  // Made-up entries, so that the list is something to beat from the start. Tenth place is
  // about halfway through mission 1, fifth a cleared mission 1 and first a cleared
  // mission 3 with its bonus goal.
  const DEFAULTS = Object.freeze([
    ['SKY', 135000], ['ORU', 112000], ['NOV', 92000], ['KES', 70000], ['VEX', 50000],
    ['TAU', 42000], ['LUM', 35000], ['PIX', 29000], ['ARC', 23000], ['BIT', 18000]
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

  SL.highscores = { KEY, SIZE, LETTERS, defaults, sanitize, qualifies, insert };
})(globalThis.SL || (globalThis.SL = {}));
