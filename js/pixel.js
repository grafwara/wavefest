/* Pixel-Sprites (Avatare, Crew, Icons) als SVG – 12 × 12 Raster */
window.Pixel = (() => {
  const PAL = {
    k: '#0b0b14', s: '#f5c9a4', t: '#d39a6a', d: '#8a5a36', e: '#111111', m: '#b03a48',
    h: '#4a2f1a', a: '#b5562c', n: '#17171f', b: '#e8c45a', H: '#c9c9d6',
    p: '#ff3dbb', l: '#ff9ee0', v: '#9b5cff', V: '#5b2bb0', c: '#35f0ff', y: '#ffd23d', o: '#ff8a3d',
    r: '#ff3d5a', g: '#8a8fa8', G: '#3dff8b', w: '#ffffff', u: '#2f6bff', U: '#1c3f9e', z: '#2a2f55', Z: '#151832'
  };

  const S = {
    /* ---------- Spieler-Avatare ---------- */
    cap: [
      '............', '...rrrrrr...', '..rrrrrrrr..', '..rrrrrrrrrr',
      '..khhhhhhk..', '..kssssssk..', '..ksessesk..', '..kssssssk..',
      '..kssmmssk..', '...kssssk...', '..zzzzzzzz..', '.zzzzzzzzzz.'
    ],
    lena: [
      '...aaaaaa...', '..aaaaaaaa..', '.aaaaaaaaaa.', '.aaaassssaa.',
      '.aasssssssa.', '.aasesssesa.', '.aasssssssa.', '.aassmmsssa.',
      '.aaasssssaa.', '.aa..ss..aa.', '.appppppppa.', '.pppppppppp.'
    ],
    afro: [
      '...nnnnnn...', '..nnnnnnnn..', '.nnnnnnnnnn.', '.nnnnnnnnnn.',
      '..nddddddn..', '..kdeddedk..', '..kddddddk..', '..kddmmddk..',
      '...kddddk...', '....kddk....', '..zzzyyzzz..', '.zzzzzzzzzz.'
    ],
    helm: [
      '............', '....yyyy....', '...yyyyyy...', '..yyyyyyyy..',
      '.yyyyyyyyyy.', '..kttttttk..', '..ktettetk..', '..kttttttk..',
      '..kttmmttk..', '...kttttk...', '..oyooooyo..', '.oyooooooyo.'
    ],
    buns: [
      '.ll......ll.', 'llll....llll', 'lllllllllll.', '.llllllllll.',
      '..ltttttttl.', '..ktettetk..', '..kttttttk..', '..kttmmttk..',
      '...kttttk...', '....kttk....', '..cccccccc..', '.cccccccccc.'
    ],
    shades: [
      '............', '...nnnnnn...', '..nnnnnnnn..', '..knnnnnnk..',
      '..kttttttk..', '..kkkkkkkk..', '..kckttkck..', '..kttttttk..',
      '..kttmmttk..', '...kttttk...', '...yyyyyy...', '.vvvvvvvvvv.'
    ],
    beanie: [
      '............', '....uuuu....', '...uuuuuu...', '..uuuuuuuu..',
      '..wwwwwwww..', '..kbssssbk..', '..ksessesk..', '..kssssssk..',
      '..kssmmssk..', '...kssssk...', '..gggggggg..', '.gggggggggg.'
    ],
    braids: [
      '...nnnnnn...', '..nnnnnnnn..', '.nnnnnnnnnn.', '.nnnddddnnn.',
      '.nnddddddnn.', '.nndeddednn.', '.nnddddddnn.', '.nnddmmddnn.',
      '.ynnddddnny.', '.n...dd...n.', '.yooooooooy.', '.oooooooooo.'
    ],
    gamer: [
      '...GGGGGG...', '..GGGGGGGG..', '.ckGGGGGGkc.', '.ckssssssk c',
      '.cksesseskc.', '.ckssssssk..', '..kssmmssk..', '..ckssssk...',
      '..c.kkkk....', '...c........', '..vvvvvvvv..', '.vvvvvvvvvv.'
    ],
    robo: [
      '.....rr.....', '.....kk.....', '..gggggggg..', '..gkkkkkkg..',
      '..gkcggckg..', '..gkkkkkkg..', '..gggggggg..', '..gkwkwkwg..',
      '..gggggggg..', '....gggg....', '..cccccccc..', '.cccccccccc.'
    ],

    /* ---------- Crew ---------- */
    jo: [
      '............', '....yyyy....', '...yyyyyy...', '..yyyyyyyy..',
      '.yyyyyyyyyy.', '..ksssssskb.', '..ksessesbbb', '..kssssssbb.',
      '..kssmmssk.b', '...kssssk...', '..oyooooyo..', '.oyooooooyo.'
    ],
    kofi: [
      '...oooooo...', '..o......o..', '..onnnnnno..', '.oonnnnnnoo.',
      '.ookddddkoo.', '..kdeddedk..', '..kddddddk..', '..kddmmddk..',
      '...kddddk...', '....kddk....', '..oooooooo..', '.oooooooooo.'
    ],
    marco: [
      '............', '...hhhhhh...', '..hhhhhhhh..', '..khhhhhhk..',
      '..kssssssk..', '..ksessesk..', '..kssssssk..', '..khhhhhhk..',
      '..khhmmhhk..', '...khhhhk...', '..UUUUUUUU..', '.UUUyUUyUUU.'
    ],
    emre: [
      '............', '...nnnnnn...', '..nnnnnnnn..', '.knnnnnnnnk.',
      'gkttttttttkg', 'gktettttetkg', '.kttttttttk.', '.kttttttttk.',
      '..kttmmttkg.', '...kttttkg..', '..zzzzzzgz..', '.zzzzzzzzzz.'
    ],
    nova: [
      '...vvvvvv...', '..vvvvvvvv..', '.cvvvvvvvvc.', 'ccvvvvvvvvcc',
      'ccvtttttvvcc', '.cktettetkc.', '..kttttttk..', '..kttmmttk..',
      '..vkttttkv..', '..v.kttk.v..', '..pppppppp..', '.pppppppppp.'
    ],
    mo: [
      '............', '...kkkkkk...', '..kddddddk..', '..kddddddk..',
      '..kddddddk..', '..kkkkkkkk..', '..kkkddkkk..', '..kddddddk..',
      '..kddmmddk..', '...kddddk...', '.kkkyyyykkk.', 'kkkkkkkkkkkk'
    ],
    flatline: [
      '...kkkkkk...', '..kZZZZZZk..', '.kZZZZZZZZk.', '.kZHHHHHHZk.',
      '.kZkkkkkkZk.', '.kZrrrrrrZk.', '.kZkkkkkkZk.', '.kZHHHHHHZk.',
      '.kZHkkkkHZk.', '..kZHHHHZk..', '.ZZZZrrZZZZ.', 'ZZZZZZZZZZZZ'
    ],

    ayla: [
      '...nnnnnn...', '..nnnnnnnnn.', '.nnnnnnnnnnn', 'gnttttttttng',
      'gktettttetkg', '.kttttttttkn', '.ggttmmtttkn', '...ktttttk.n',
      '....kttk...n', '..cccccccc..', '.ccwcccccwc.', '.cccccccccc.'
    ],
    sepp: [
      '............', '...GGGGGG...', '..GGGGGGGG..', '.GGGGGGGGGG.',
      '..kssssssk..', '..ksessesk..', '..kssssssk..', '..khhhhhhk..',
      '..khhmmhhk..', '...khhhhk...', '..wwUUUUww..', '.wwwUUUUwww.'
    ],
    lag: [
      '...VVVVVV...', '..VVVVVVVV..', '.VVkkkkkkVV.', '.VkkkcckkkV.',
      '.VkckkkkgkV.', '.VkckkkkgkV.', '.VkkkggkkkV.', '.VVkkkkkkVV.',
      '..VVVVVVVV..', '...VrrrrV...', '.VVVVrrVVVV.', 'VVVVVVVVVVVV'
    ],

    /* ---------- Icons ---------- */
    bolt: ['......yy', '.....yy.', '....yy..', '...yyyy.', '..yyyy..', '....yy..', '...yy...', '..yy....'],
    crowd: [
      '..k.....k...', '.kkk...kkk..', '.kkk.k.kkk..', '..k.kkk.k...',
      '.kkk.kkk.kk.', 'kkkkk.k.kkkk', 'kkkkkkkkkkkk'
    ],
    trafo: [
      '.gggggggggg.', 'gkkkkkkkkkkg', 'gkyyyykyyyyg', 'gkykkykykkyg', 'gkyyyykyyyyg', 'gkykkykykkyg',
      'gkyyyykyyyyg', 'gkkkkkkkkkkg', '.gggggggggg.', '..r......k..', '..r......k..'
    ],
    heiz: ['gggggggggg', 'gkkkkkkkkg', 'gkrororokg', 'gkorororkg', 'gkrororokg', 'gkorororkg', 'gkkkkkkkkg', 'gggggggggg', '.g......g.'],
    fan: ['..gggggg..', '.gkcckkkg.', 'gkkcckkkkg', 'gkkkwwcckg', 'gkcckwwkkg', 'gkkkkcckkg', '.gkkkcckg.', '..gggggg..', '....gg....', '..gggggg..'],
    spot: ['....gg....', '...g..g...', '.gggggggg.', 'gkkkkkkkyg', 'gkkkkkkyyg', 'gkkkkkkyyg', 'gkkkkkkkyg', '.gggggggg.', '...g..g...', '..gg..gg..'],
    cool: ['uuuuuuuuuu', 'uwwwwwwwwu', 'uwccwwccwu', 'uwwwwwwwwu', 'uuuuuuuuuu', 'uwwwwwwwwu', 'uwcwwwwcwu', 'uwwwcwwwwu', 'uwwwwwwwwu', 'uuuuuuuuuu']
  };

  const AVATARS = ['cap', 'lena', 'afro', 'helm', 'buns', 'shades', 'beanie', 'braids', 'gamer', 'robo'];

  const cache = {};
  function svg(name, size = 48, cls = '') {
    const rows = S[name] || S.helm;
    if (!cache[name]) {
      const w = Math.max(...rows.map(r => r.length));
      let rects = '';
      rows.forEach((row, y) => {
        [...row].forEach((ch, x) => {
          if (ch !== '.' && ch !== ' ' && PAL[ch]) rects += `<rect x="${x}" y="${y}" width="1.05" height="1.05" fill="${PAL[ch]}"/>`;
        });
      });
      cache[name] = { rects, w, h: rows.length };
    }
    const c = cache[name];
    return `<svg class="px ${cls}" viewBox="0 0 ${c.w} ${c.h}" width="${size}" height="${Math.round(size * c.h / c.w)}" shape-rendering="crispEdges" aria-hidden="true">${c.rects}</svg>`;
  }
  const avatar = (i, size = 40, cls = '') => svg(AVATARS[(i | 0) % AVATARS.length], size, cls);

  return { svg, avatar, AVATARS };
})();
