import { Card, Rank } from './types';

export const RANK_VALUES: Record<Rank, number> = {
  '2':2,'3':3,'4':4,'5':5,'6':6,'7':7,'8':8,'9':9,
  'T':10,'J':11,'Q':12,'K':13,'A':14
};

export interface HandResult {
  score: number;
  rank: number; // -1=none, 0=High Card, 1=Pair, ..., 8=SF, 9=Royal
  name: string;
}

function combinations<T>(arr: T[], k: number): T[][] {
  if (k === 0) return [[]];
  if (arr.length < k) return [];
  const [first, ...rest] = arr;
  return [
    ...combinations(rest, k - 1).map(c => [first, ...c]),
    ...combinations(rest, k),
  ];
}

function evaluate5(cards: Card[]): HandResult {
  const rv = cards.map(c => RANK_VALUES[c.rank]).sort((a, b) => b - a);
  const suits = cards.map(c => c.suit);
  const isFlush = suits.every(s => s === suits[0]);

  const uRanks = [...new Set(rv)].sort((a, b) => b - a);
  let isStraight = false;
  let strHigh = 0;
  if (uRanks.length === 5) {
    if (uRanks[0] - uRanks[4] === 4) { isStraight = true; strHigh = uRanks[0]; }
    if (uRanks[0] === 14 && uRanks[1] === 5 && uRanks[2] === 4 && uRanks[3] === 3 && uRanks[4] === 2) {
      isStraight = true; strHigh = 5;
    }
  }

  const freq: Record<number, number> = {};
  rv.forEach(r => freq[r] = (freq[r] || 0) + 1);
  const groups = Object.entries(freq)
    .map(([r, c]) => ({ r: +r, c }))
    .sort((a, b) => b.c - a.c || b.r - a.r);

  const enc = (base: number, ...parts: number[]) =>
    parts.reduce((acc, p, i) => acc + p * Math.pow(15, parts.length - 1 - i), base);

  if (isFlush && isStraight && strHigh === 14) return { score: 9e6, rank: 9, name: 'Royal Flush' };
  if (isFlush && isStraight) return { score: 8e6 + strHigh, rank: 8, name: 'Straight Flush' };
  if (groups[0].c === 4) return { score: enc(7e6, groups[0].r, groups[1].r), rank: 7, name: 'Four of a Kind' };
  if (groups[0].c === 3 && groups[1]?.c === 2) return { score: enc(6e6, groups[0].r, groups[1].r), rank: 6, name: 'Full House' };
  if (isFlush) return { score: enc(5e6, ...rv), rank: 5, name: 'Flush' };
  if (isStraight) return { score: 4e6 + strHigh, rank: 4, name: 'Straight' };
  if (groups[0].c === 3) return { score: enc(3e6, groups[0].r, groups[1].r, groups[2].r), rank: 3, name: 'Three of a Kind' };
  if (groups[0].c === 2 && groups[1]?.c === 2) {
    const [h, l] = [Math.max(groups[0].r, groups[1].r), Math.min(groups[0].r, groups[1].r)];
    return { score: enc(2e6, h, l, groups[2].r), rank: 2, name: 'Two Pair' };
  }
  if (groups[0].c === 2) return { score: enc(1e6, groups[0].r, groups[1].r, groups[2].r, groups[3].r), rank: 1, name: 'One Pair' };
  return { score: enc(0, ...rv), rank: 0, name: 'High Card' };
}

export function evaluateHand(all: Card[]): HandResult {
  if (all.length < 2) return { score: 0, rank: -1, name: 'No cards' };
  if (all.length < 5) {
    const rv = all.map(c => RANK_VALUES[c.rank]).sort((a, b) => b - a);
    const isPair = rv[0] === rv[1];
    if (isPair) return { score: 1e6 + rv[0] * 10000, rank: 1, name: 'Pocket Pair' };
    return { score: rv[0] * 100 + (rv[1] ?? 0), rank: 0, name: 'High Card' };
  }
  return combinations(all, 5)
    .map(evaluate5)
    .reduce((best, h) => (h.score > best.score ? h : best));
}

export function countDraws(holeCards: Card[], communityCards: Card[]) {
  const all = [...holeCards, ...communityCards];

  // Flush draw: exactly 4 of the same suit
  const sc: Record<string, number> = {};
  all.forEach(c => sc[c.suit] = (sc[c.suit] || 0) + 1);
  const flushDraw = Object.values(sc).some(n => n === 4);

  // Straight draws
  const rankNums = all.map(c => RANK_VALUES[c.rank]);
  const ranksSet = new Set(rankNums);
  if (ranksSet.has(14)) ranksSet.add(1); // Ace low
  const ranks = [...ranksSet].sort((a, b) => a - b);

  let oesd = false;
  let gutshot = false;

  // OESD: 4 exactly consecutive ranks
  for (let low = 1; low <= 11; low++) {
    if ([low, low+1, low+2, low+3].every(r => ranks.includes(r))) {
      oesd = true;
      break;
    }
  }

  // Gutshot: 4 ranks in a 5-card span with 1 missing
  if (!oesd) {
    for (let low = 1; low <= 10; low++) {
      const span = [low, low+1, low+2, low+3, low+4];
      if (span.filter(r => ranks.includes(r)).length === 4) {
        gutshot = true;
        break;
      }
    }
  }

  return { flushDraw, oesd, gutshot };
}
