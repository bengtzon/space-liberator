// Palette and pixel art as data. No canvas here, so it can be checked by tests.
(function (SL) {
  'use strict';

  // One shared palette (the design allows at most 48 colours).
  const PALETTE = Object.freeze({
    k: '#05060f', // space black
    n: '#0b1026', // night
    N: '#141c3d', // deep blue
    v: '#24204a', // nebula violet
    V: '#3a2b63', // nebula light
    d: '#1f2740', // hull shadow
    s: '#3b4a6b', // hull dark
    b: '#5f749c', // hull mid
    B: '#93a9c9', // hull light
    w: '#d4e2f2', // highlight
    W: '#ffffff', // white
    o: '#ff8a2a', // orange lamp
    O: '#ffc24d', // warm yellow
    y: '#fff2a8', // pale yellow
    r: '#c8263a', // red core
    R: '#ff5964', // red light
    m: '#6b1830', // dark red
    c: '#3fd8ff', // cyan shot
    C: '#b5f4ff', // cyan light
    t: '#1b7fb8', // cyan dark
    p: '#1c4a63', // planet sea
    P: '#2f7a7a', // planet land
    q: '#69b59a', // planet light
    g: '#8a8f9c', // smoke
    G: '#4d5260'  // smoke dark
  });

  // '.' is transparent; every other letter is a palette key.
  const SHIP = [
    '......ssss..................',
    '.....sBBBBs.................',
    '.....ssbBBBs................',
    '...dddsbbbBBsssss...........',
    '..dBBBBBBBBBBBBBBBss........',
    '.odbwwwwwwwwwwBBrRRCss......',
    'OOdsbbbbbbbbbbbbrrrBBBBBwww.',
    '.odsbbbsssbbbbbbbbbBBBBss...',
    '..dssssssssssssbbbbsss......',
    '...dddsoossddddsss..........',
    '.....sbbbbs.................',
    '.....sssss..................'
  ];
  // Banked variants: one wing foreshortened.
  const SHIP_UP = [
    '............................',
    '......ssss..................',
    '.....sBBBBs.................',
    '...dddsbbBBBsssss...........',
    '..dBBBBBBBBBBBBBBBss........',
    '.odbbwwwwwwwwwBBrRRCss......',
    'OOdbbbbbbbbbbbbbrrrBBBBBwww.',
    '.odbbbbbbbbbbbbbbbbBBBBss...',
    '..dsssbbbsssssbbbbbsss......',
    '...dsbbboossddddsss.........',
    '....dsbbbbbs................',
    '.....sssss..................'
  ];
  const SHIP_DOWN = [
    '.....sssss..................',
    '....dsBBBBBs................',
    '...dsBBBBBBBsssss...........',
    '..dBBwwwwwwwwwBBBBss........',
    '..dbbbbbbbbbbbbbrRRCss......',
    '.odssssssssssssbrrrBBBss....',
    'OOdsssssssssssssbbbbbbbbwww.',
    '.oddddddddddddddsssssss.....',
    '..dddddsoossddddsss.........',
    '.....ssbbss.................',
    '......sss...................',
    '............................'
  ];

  const DRONE = [
    [
      '.....sss.....',
      '...ssBBBss...',
      '..sBwwBBBBs..',
      '.sBwBsssBBss.',
      'oBBBsrRrsBss.',
      'OBBBsRWRsBssg',
      'oBBBsrRrssss.',
      '.sBBssssssss.',
      '..sBBBsssss..',
      '...sssssss...',
      '.....sss.....'
    ],
    [
      '.....sss.....',
      '...ssBBBss...',
      '..sBwwBBBBs..',
      '.sBwBsssBBss.',
      'yBBBsmrmsBss.',
      'WBBBsrRrsBssg',
      'yBBBsmrmssss.',
      '.sBBssssssss.',
      '..sBBBsssss..',
      '...sssssss...',
      '.....sss.....'
    ]
  ];

  const COIN = [
    '....oooo....',
    '..ooOOOOoo..',
    '.oOOyyyyOOo.',
    '.oOyOOOOoOo.',
    'oOyOOooOOoOo',
    'oOyOoOOOOoOo',
    'oOyOoOOOOoOo',
    'oOyOOooOOoOo',
    '.oOyOOOOoOo.',
    '.oOOooooOOo.',
    '..ooOOOOoo..',
    '....oooo....'
  ];

  const LIFE = [
    '..bB.......',
    '.sBBBBs....',
    'obwwwwrRww.',
    '.sbbbbbs...',
    '..ss.......'
  ];

  SL.art = { PALETTE, sprites: { SHIP, SHIP_UP, SHIP_DOWN, DRONE, COIN, LIFE } };
})(globalThis.SL || (globalThis.SL = {}));
