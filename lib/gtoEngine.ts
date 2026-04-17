import { GameState, GTOResult, Position } from './types';
import { evaluateHand, countDraws } from './handEvaluator';
import { isInOpenRange, preflopHandStrength } from './preflopRanges';

const VILLAIN_RANGE_WIDTH: Record<Position, number> = {
  UTG: 0.13, HJ: 0.18, CO: 0.27, BTN: 0.45, SB: 0.42, BB: 0.30,
};

const HAND_RANK_EQUITY: Record<number, number> = {
  9: 0.995, 8: 0.980, 7: 0.950, 6: 0.880,
  5: 0.800, 4: 0.750, 3: 0.680, 2: 0.580,
  1: 0.520, 0: 0.320,
};

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

function normalize(fold: number, call: number, raise: number) {
  const total = fold + call + raise || 1;
  return {
    foldFreq: Math.round((fold / total) * 100),
    callFreq: Math.round((call / total) * 100),
    raiseFreq: Math.round((raise / total) * 100),
  };
}

function villainRangeAdj(villainPos: Position | null): number {
  if (!villainPos) return 0;
  return (VILLAIN_RANGE_WIDTH[villainPos] - 0.25) * 0.12;
}

export function analyzeGTO(state: GameState): GTOResult {
  const { holeCards, communityCards, position, villainPosition, potSize, betToCall, stackSize } = state;
  const reasoning: string[] = [];
  const isPotEmpty = betToCall === 0;
  const isPreflop = communityCards.length === 0;

  if (villainPosition) {
    const widthPct = Math.round(VILLAIN_RANGE_WIDTH[villainPosition] * 100);
    reasoning.push(`${villainPosition} のレンジ幅: 約${widthPct}%のハンドでベット。`);
  }

  // PRE-FLOP
  if (isPreflop && holeCards.length === 2) {
    const [c1, c2] = holeCards;
    const inRange = isInOpenRange(c1, c2, position);
    const strength = preflopHandStrength(c1, c2);
    const potOdds = potSize > 0 && betToCall > 0 ? betToCall / (betToCall + potSize) : 0;
    const adjStrength = clamp(strength + villainRangeAdj(villainPosition) * 100, 0, 100);

    if (position === 'BB') {
      reasoning.push('BB: ディフェンスレンジで判断。');
      const threshold = potOdds * 100;
      if (adjStrength >= threshold) {
        if (adjStrength >= 70) {
          reasoning.push(`ハンド強度 ${adjStrength.toFixed(0)}% → 3-ベット推奨。`);
          return { ...normalize(5, 20, 75), primaryAction: 'raise', equity: adjStrength / 100, potOdds, handName: 'Premium', reasoning };
        }
        reasoning.push(`ハンド強度がポットオッズ(${(potOdds*100).toFixed(0)}%)を上回る → コール。`);
        return { ...normalize(10, 75, 15), primaryAction: 'call', equity: adjStrength / 100, potOdds, handName: 'Defending', reasoning };
      }
      reasoning.push(`ハンド強度がポットオッズを下回る → フォールド。`);
      return { ...normalize(85, 10, 5), primaryAction: 'fold', equity: adjStrength / 100, potOdds, handName: 'Weak', reasoning };
    }

    if (inRange) {
      reasoning.push(`${c1.rank}${c2.rank} は ${position} のオープンレンジ内。`);
      if (isPotEmpty) {
        reasoning.push('ベットなし → オープンレイズ。');
        return { ...normalize(0, 10, 90), primaryAction: 'raise', equity: adjStrength / 100, potOdds, handName: 'In range', reasoning };
      }
      if (adjStrength >= 70) {
        reasoning.push('プレミアムハンド → 3-ベット推奨。');
        return { ...normalize(5, 25, 70), primaryAction: 'raise', equity: adjStrength / 100, potOdds, handName: 'Premium', reasoning };
      }
      reasoning.push('レンジ内かつレイズに直面 → コール or 3-ベット混合。');
      return { ...normalize(10, 65, 25), primaryAction: 'call', equity: adjStrength / 100, potOdds, handName: 'In range', reasoning };
    }

    reasoning.push(`${c1.rank}${c2.rank} は ${position} のオープンレンジ外。`);
    if (adjStrength >= 60 && potOdds < 0.25) {
      reasoning.push('マージナルハンド・低ポットオッズ → コール/フォールド混合。');
      return { ...normalize(55, 40, 5), primaryAction: 'fold', equity: adjStrength / 100, potOdds, handName: 'Marginal', reasoning };
    }
    reasoning.push('このポジションでは強度不足 → フォールド。');
    return { ...normalize(90, 8, 2), primaryAction: 'fold', equity: adjStrength / 100, potOdds, handName: 'Outside range', reasoning };
  }

  // POST-FLOP
  const allCards = [...holeCards, ...communityCards];
  const hand = evaluateHand(allCards);
  const { flushDraw, oesd, gutshot } = countDraws(holeCards, communityCards);
  const street = communityCards.length === 3 ? 'flop' : communityCards.length === 4 ? 'turn' : 'river';

  let baseEquity = clamp((HAND_RANK_EQUITY[hand.rank] ?? 0.32) + villainRangeAdj(villainPosition), 0.01, 0.99);

  const drawFactor = street === 'flop' ? 1.0 : street === 'turn' ? 0.5 : 0;
  let drawBonus = 0;
  if (flushDraw) { drawBonus += 0.17 * drawFactor; reasoning.push('フラッシュドロー: +17%エクイティ。'); }
  if (oesd)      { drawBonus += 0.15 * drawFactor; reasoning.push('両面ストレートドロー(OESD): +15%エクイティ。'); }
  if (gutshot)   { drawBonus += 0.08 * drawFactor; reasoning.push('ガットショット: +8%エクイティ。'); }

  const equity = clamp(baseEquity + drawBonus, 0.01, 0.99);
  const potOdds = potSize > 0 && betToCall > 0 ? betToCall / (betToCall + potSize) : 0;

  reasoning.push(`ハンド: ${hand.name} (推定エクイティ ${(equity * 100).toFixed(0)}%)`);
  if (potOdds > 0) {
    reasoning.push(`ポットオッズ: ${(potOdds * 100).toFixed(0)}% (${betToCall}BBコールで${potSize}BBのポットを争う)`);
  } else {
    reasoning.push('ベットなし → アクションを起こす側。');
  }

  const spr = stackSize / (potSize || 1);
  if (spr < 3) reasoning.push(`低SPR(${spr.toFixed(1)}) → スタックコミットしやすい状況。`);

  const equityEdge = equity - potOdds;
  let fold: number, call: number, raise: number;
  let primaryAction: 'fold'|'call'|'raise';

  if (hand.rank >= 6) {
    raise = 80; call = 20; fold = 0; primaryAction = 'raise';
    reasoning.push('モンスターハンド → バリューレイズ。');
  } else if (hand.rank >= 4) {
    raise = 60; call = 35; fold = 5; primaryAction = 'raise';
    reasoning.push('強いメイドハンド → バリューレイズ。');
  } else if (equityEdge > 0.20) {
    raise = 55; call = 40; fold = 5; primaryAction = 'raise';
    reasoning.push('エクイティが大きくポットオッズを超過 → バリューレイズ推奨。');
  } else if (equityEdge > 0.10) {
    raise = 35; call = 58; fold = 7; primaryAction = 'call';
    reasoning.push('エクイティがポットオッズを上回る → コール or レイズ。');
  } else if (equityEdge > 0.02) {
    raise = 15; call = 75; fold = 10; primaryAction = 'call';
    reasoning.push('わずかなエクイティアドバンテージ → 主にコール。');
  } else if (equityEdge > -0.05) {
    raise = 10; call = 45; fold = 45; primaryAction = 'fold';
    reasoning.push('ブレークイーブン付近 → コール/フォールド混合。ポジションとスタック深さを考慮。');
  } else {
    const bluffRate = clamp(potOdds, 0.05, 0.15);
    raise = Math.round(bluffRate * 100);
    fold = Math.round((1 - bluffRate) * 80);
    call = 100 - raise - fold;
    primaryAction = 'fold';
    reasoning.push(`エクイティがポットオッズを下回る → フォールド。GTO上${raise}%でブラフレイズ。`);
  }

  return { ...normalize(fold, call, raise), primaryAction, equity, potOdds, handName: hand.name, reasoning };
}
