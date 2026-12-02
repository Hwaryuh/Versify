const INITIALS = { kk: [1], tt: [4], pp: [8], ss: [10], jj: [13], ch: [14], sh: [9], g: [0], k: [0, 15], n: [2], d: [3], t: [3, 16], r: [5], l: [5], m: [6], b: [7], p: [7, 17], s: [9], j: [12], h: [18] };
const MEDIALS = {
  yeo: [6], yae: [3], wae: [10], you: [17], ya: [2], ye: [7], yo: [12], yu: [17], wa: [9], wo: [14], we: [15], wi: [16],
  eo: [4], eu: [18], ae: [1], oe: [11], ui: [19], ou: [13], oo: [13], ee: [20],
  a: [0], e: [5], i: [20], o: [8], u: [13, 4],
};
const FINALS = { ng: 21, k: 1, n: 4, t: 7, l: 8, m: 16, p: 17 };

const MAX_GUESSES = 3;
const MAX_SYLLABLES = 8;
const HANGUL_BASE = 0xac00;

const alternation = keys => keys.sort((a, b) => b.length - a.length).join('|');
const SYLLABLE = new RegExp(`^(${alternation(Object.keys(INITIALS))})?(${alternation(Object.keys(MEDIALS))})(?:(${alternation(Object.keys(FINALS))})(?![aeiouyw]))?`);

function parseToken(token) {
  const syllables = [];
  let rest = token.replace(/(?<=[aeiou])h(?![aeiouy])/g, '');
  while (rest) {
    const m = SYLLABLE.exec(rest);
    if (!m) return null;
    syllables.push({ initials: INITIALS[m[1]] || [11], medials: MEDIALS[m[2]], final: FINALS[m[3]] ?? 0 });
    rest = rest.slice(m[0].length);
  }
  return syllables;
}

function guessHangul(name) {
  const tokens = name.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().split(/[^a-z]+/).filter(Boolean);
  if (!tokens.length || tokens.length > 4) return [];
  const syllables = [];
  for (const token of tokens) {
    const parsed = parseToken(token);
    if (!parsed) return [];
    syllables.push(...parsed);
  }
  if (!syllables.length || syllables.length > MAX_SYLLABLES) return [];
  let names = [''];
  for (const s of syllables) {
    names = names.flatMap(prefix => s.initials.flatMap(i => s.medials.map(m => prefix + String.fromCodePoint(HANGUL_BASE + (i * 21 + m) * 28 + s.final))));
    if (names.length > MAX_GUESSES) names.length = MAX_GUESSES;
  }
  return names;
}

export { guessHangul };
