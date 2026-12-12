// rng.js — deterministic seedable random numbers for a whole run.
// Every shuffle, map, enemy intent and reward draws from one stream, so a
// seed typed on the title screen always rebuilds the same storm.

export function hashSeed(text) {
  let h = 2166136261 >>> 0;
  const s = String(text);
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export class Rng {
  constructor(seedText) {
    this.state = hashSeed(seedText) || 2654435769;
    this.seedText = String(seedText);
  }
  next() {
    // mulberry32: small, fast, good enough for shuffling a deck.
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  int(min, max) {
    return min + Math.floor(this.next() * (max - min + 1));
  }
  chance(p) {
    return this.next() < p;
  }
  pick(list) {
    return list[Math.floor(this.next() * list.length)];
  }
  shuffle(list) {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }
  sample(list, count) {
    return this.shuffle(list).slice(0, Math.min(count, list.length));
  }
}

export function randomSeedText() {
  const words = ['brine', 'lantern', 'squall', 'kelp', 'harbor', 'tide', 'gloam', 'salt'];
  const a = words[Math.floor(Math.random() * words.length)];
  const b = words[Math.floor(Math.random() * words.length)];
  return a + '-' + b + '-' + Math.floor(Math.random() * 900 + 100);
}
