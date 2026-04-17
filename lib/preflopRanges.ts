import { Card, Position } from './types';
import { RANK_VALUES } from './handEvaluator';

const RANK_ORDER = '23456789TJQKA';

// Opening ranges (RFI) by position — 6-handed
const RANGES: Record<string, Set<string>> = {
  UTG: new Set([
    'AA','KK','QQ','JJ','TT','99','88','77',
    'AKs','AQs','AJs','ATs','KQs','KJs','QJs','JTs',
    'AKo','AQo','AJo','KQo',
  ]),
  HJ: new Set([
    'AA','KK','QQ','JJ','TT','99','88','77','66',
    'AKs','AQs','AJs','ATs','A9s','A8s',
    'KQs','KJs','KTs','QJs','QTs','JTs','T9s','98s',
    'AKo','AQo','AJo','ATo','KQo','KJo',
  ]),
  CO: new Set([
    'AA','KK','QQ','JJ','TT','99','88','77','66','55','44',
    'AKs','AQs','AJs','ATs','A9s','A8s','A7s','A6s','A5s','A4s','A3s','A2s',
    'KQs','KJs','KTs','K9s','K8s','QJs','QTs','Q9s',
    'JTs','J9s','T9s','T8s','98s','97s','87s','86s','76s','75s','65s',
    'AKo','AQo','AJo','ATo','A9o','KQo','KJo','KTo','QJo','QTo','JTo',
  ]),
  BTN: new Set([
    'AA','KK','QQ','JJ','TT','99','88','77','66','55','44','33','22',
    'AKs','AQs','AJs','ATs','A9s','A8s','A7s','A6s','A5s','A4s','A3s','A2s',
    'KQs','KJs','KTs','K9s','K8s','K7s','K6s','K5s','K4s','K3s','K2s',
    'QJs','QTs','Q9s','Q8s','Q7s','Q6s','JTs','J9s','J8s','J7s',
    'T9s','T8s','T7s','98s','97s','96s','87s','86s','85s',
    '76s','75s','74s','65s','64s','63s','54s','53s','43s',
    'AKo','AQo','AJo','ATo','A9o','A8o','A7o',
    'KQo','KJo','KTo','K9o','QJo','QTo','Q9o',
    'JTo','J9o','T9o','T8o','98o','97o','87o','86o','76o','65o',
  ]),
  SB: new Set([
    'AA','KK','QQ','JJ','TT','99','88','77','66','55','44','33','22',
    'AKs','AQs','AJs','ATs','A9s','A8s','A7s','A6s','A5s','A4s','A3s','A2s',
    'KQs','KJs','KTs','K9s','K8s','K7s','K6s','K5s',
    'QJs','QTs','Q9s','Q8s','JTs','J9s','J8s',
    'T9s','T8s','T7s','98s','97s','87s','86s','76s','75s','65s','64s','54s',
    'AKo','AQo','AJo','ATo','A9o','A8o',
    'KQo','KJo','KTo','K9o','QJo','QTo','JTo','J9o','T9o','98o','87o','76o',
  ]),
  BB: new Set([]), // BB defends vs raises, no open raise
};

function handKey(c1: Card, c2: Card): string {
  const i1 = RANK_ORDER.indexOf(c1.rank);
  const i2 = RANK_ORDER.indexOf(c2.rank);
  const [high, low] = i1 >= i2 ? [c1, c2] : [c2, c1];
  if (high.rank === low.rank) return `${high.rank}${low.rank}`;
  return `${high.rank}${low.rank}${high.suit === low.suit ? 's' : 'o'}`;
}

export function isInOpenRange(c1: Card, c2: Card, pos: Position): boolean {
  return RANGES[pos]?.has(handKey(c1, c2)) ?? false;
}

export function preflopHandStrength(c1: Card, c2: Card): number {
  const r1 = RANK_VALUES[c1.rank];
  const r2 = RANK_VALUES[c2.rank];
  const suited = c1.suit === c2.suit;
  const isPair = r1 === r2;
  const high = Math.max(r1, r2);
  const low = Math.min(r1, r2);

  let score = 0;
  if (isPair) {
    score = 50 + (high - 2) * 3.4;
  } else {
    score = high * 2.5 + low * 0.8;
    if (suited) score += 4;
    if (high - low <= 3) score += 2;
    if (high - low === 1) score += 1;
  }
  return Math.min(100, Math.max(0, score));
}
