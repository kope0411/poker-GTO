import { GameState, GTOResult } from './types';
import { evaluateHand, countDraws } from './handEvaluator';
import { isInOpenRange, preflopHandStrength } from './preflopRanges';

// Approximate heads-up equity by hand rank
const HAND_RANK_EQUITY: Record<number, number> = {
  9: 0.995, // Royal Flush
  8: 0.980, // Straight Flush
  7: 0.950, // Four of a Kind
  6: 0.880, // Full House
  5: 0.800, // Flush
  4: 0.750, // Straight
  3: 0.680, // Three of a Kind
  2: 0.580, // Two Pair
  1: 0.520, // One Pair
  0: 0.320, // High Card
};

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

function normalize(fold: number, call: number, raise: number) {
  const total = fold + call + raise;
  return {
    foldFreq: Math.round((fold / total) * 100),
    callFreq: Math.round((call / total) * 100),
    raiseFreq: Math.round((raise / total) * 100),
  };
}

export function analyzeGTO(state: GameState): GTOResult {
  const { holeCards, communityCards, position, potSize, betToCall, stackSize } = state;
  const reasoning: string[] = [];
  const isPotEmpty = betToCall === 0;
  const isPreflop = communityCards.length === 0;

  // --- PRE-FLOP ---
  if (isPreflop && holeCards.length === 2) {
    const [c1, c2] = holeCards;
    const inRange = isInOpenRange(c1, c2, position);
    const strength = preflopHandStrength(c1, c2);
    const potOdds = potSize > 0 ? betToCall / (betToCall + potSize) : 0;

    if (position === 'BB') {
      // BB defends: wide defense range, based on pot odds
      reasoning.push('BB: Defend wide against raises.');
      const defend_threshold = potOdds * 100;
      if (strength >= defend_threshold) {
        reasoning.push(`Hand strength (${strength.toFixed(0)}%) clears pot odds (${(potOdds * 100).toFixed(0)}%) → Call or 3-bet.`);
        if (strength >= 70) {
          reasoning.push('Premium hand → 3-bet for value.');
          return { ...normalize(5, 20, 75), primaryAction: 'raise', equity: strength / 100, potOdds, handName: 'Premium', reasoning };
        }
        return { ...normalize(10, 75, 15), primaryAction: 'call', equity: strength / 100, potOdds, handName: 'Defending range', reasoning };
      }
      reasoning.push(`Hand strength below threshold → Fold.`);
      return { ...normalize(85, 10, 5), primaryAction: 'fold', equity: strength / 100, potOdds, handName: 'Weak', reasoning };
    }

    if (inRange) {
      reasoning.push(`${c1.rank}${c2.rank} is in ${position} opening range.`);
      if (strength >= 80) {
        reasoning.push('Premium hand → Raise for value.');
        return { ...normalize(0, 15, 85), primaryAction: 'raise', equity: strength / 100, potOdds, handName: 'Premium', reasoning };
      }
      if (isPotEmpty || betToCall <= 0) {
        reasoning.push('No bet to call → Raise (open raise).');
        return { ...normalize(0, 10, 90), primaryAction: 'raise', equity: strength / 100, potOdds, handName: 'In range', reasoning };
      }
      // Facing a raise
      reasoning.push('Facing a raise; hand in range → Call or 3-bet.');
      if (strength >= 65) {
        return { ...normalize(5, 30, 65), primaryAction: 'raise', equity: strength / 100, potOdds, handName: 'In range', reasoning };
      }
      return { ...normalize(15, 75, 10), primaryAction: 'call', equity: strength / 100, potOdds, handName: 'In range', reasoning };
    }

    reasoning.push(`${c1.rank}${c2.rank} is outside ${position} opening range.`);
    if (strength >= 60 && potOdds < 0.25) {
      reasoning.push('Marginal hand with decent pot odds → Mix call/fold.');
      return { ...normalize(50, 45, 5), primaryAction: 'fold', equity: strength / 100, potOdds, handName: 'Marginal', reasoning };
    }
    reasoning.push('Hand too weak for this position → Fold.');
    return { ...normalize(90, 8, 2), primaryAction: 'fold', equity: strength / 100, potOdds, handName: 'Outside range', reasoning };
  }

  // --- POST-FLOP ---
  const allCards = [...holeCards, ...communityCards];
  const hand = evaluateHand(allCards);
  const { flushDraw, oesd, gutshot } = countDraws(holeCards, communityCards);
  const street = communityCards.length === 3 ? 'flop' : communityCards.length === 4 ? 'turn' : 'river';

  let baseEquity = HAND_RANK_EQUITY[hand.rank] ?? 0.32;

  // Draw equity adjustments
  const drawFactor = street === 'flop' ? 1.0 : street === 'turn' ? 0.5 : 0;
  let drawBonus = 0;
  if (flushDraw) { drawBonus += 0.17 * drawFactor; reasoning.push('Flush draw: +17% equity (× street factor).'); }
  if (oesd)      { drawBonus += 0.15 * drawFactor; reasoning.push('Open-ended straight draw: +15% equity.'); }
  if (gutshot)   { drawBonus += 0.08 * drawFactor; reasoning.push('Gutshot straight draw: +8% equity.'); }

  const equity = clamp(baseEquity + drawBonus, 0.01, 0.99);

  const potOdds = potSize > 0 && betToCall > 0
    ? betToCall / (betToCall + potSize)
    : 0;

  reasoning.push(`Hand: ${hand.name} (base equity ${(baseEquity * 100).toFixed(0)}%).`);
  if (potOdds > 0) reasoning.push(`Pot odds: ${(potOdds * 100).toFixed(0)}% (call ${betToCall} into ${potSize}).`);
  else reasoning.push('No bet to face — first to act.');

  const spr = stackSize / (potSize || 1);
  const equityEdge = equity - potOdds;

  // SPR context
  if (spr < 3) reasoning.push(`Low SPR (${spr.toFixed(1)}) → Commit with strong hands.`);

  let fold: number, call: number, raise: number;
  let primaryAction: 'fold'|'call'|'raise';

  if (hand.rank >= 6) {
    // Monster: Full House+
    raise = 80; call = 20; fold = 0;
    primaryAction = 'raise';
    reasoning.push('Monster hand → Value raise.');
  } else if (hand.rank >= 4) {
    // Strong: Flush or Straight
    raise = 60; call = 35; fold = 5;
    primaryAction = 'raise';
    reasoning.push('Strong made hand → Value raise.');
  } else if (equityEdge > 0.20) {
    raise = 55; call = 40; fold = 5;
    primaryAction = 'raise';
    reasoning.push(`Equity (${(equity*100).toFixed(0)}%) far exceeds pot odds → Value raise.`);
  } else if (equityEdge > 0.10) {
    raise = 35; call = 58; fold = 7;
    primaryAction = 'call';
    reasoning.push(`Equity (${(equity*100).toFixed(0)}%) exceeds pot odds → Call or raise.`);
  } else if (equityEdge > 0.02) {
    raise = 15; call = 75; fold = 10;
    primaryAction = 'call';
    reasoning.push(`Slight equity edge → Mostly call.`);
  } else if (equityEdge > -0.05) {
    raise = 10; call = 45; fold = 45;
    primaryAction = 'fold';
    reasoning.push(`Near break-even → Mix call/fold. Consider pot size and position.`);
  } else {
    // Bluff frequency: raise at ~potOdds rate
    const bluffRate = clamp(potOdds, 0.05, 0.15);
    raise = Math.round(bluffRate * 100);
    fold = Math.round((1 - bluffRate) * 80);
    call = 100 - raise - fold;
    primaryAction = 'fold';
    reasoning.push(`Equity (${(equity*100).toFixed(0)}%) below pot odds → Fold. Bluff at ${raise}% for GTO balance.`);
  }

  // Reduce raises if stack is too shallow for 3-bet
  if (spr < 1.5 && raise > 20) {
    reasoning.push('Very low SPR → Convert raise to shove or call.');
  }

  return {
    ...normalize(fold, call, raise),
    primaryAction,
    equity,
    potOdds,
    handName: hand.name,
    reasoning,
  };
}
