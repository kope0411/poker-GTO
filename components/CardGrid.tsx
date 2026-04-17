'use client';

import { Card, Rank, Suit } from '@/lib/types';
import { RANK_VALUES } from '@/lib/handEvaluator';

const RANKS: Rank[] = ['A','K','Q','J','T','9','8','7','6','5','4','3','2'];
const SUITS: Suit[] = ['spades','hearts','diamonds','clubs'];

const SUIT_SYMBOLS: Record<Suit, string> = {
  spades: '♠', hearts: '♥', diamonds: '♦', clubs: '♣',
};
const SUIT_COLORS: Record<Suit, string> = {
  spades: 'text-slate-900', clubs: 'text-slate-900',
  hearts: 'text-red-600', diamonds: 'text-red-600',
};

interface Props {
  holeCards: Card[];
  communityCards: Card[];
  onCardClick: (card: Card) => void;
  selectMode: 'hole' | 'community';
}

function isSame(a: Card, b: Card) {
  return a.rank === b.rank && a.suit === b.suit;
}

export default function CardGrid({ holeCards, communityCards, onCardClick, selectMode }: Props) {
  return (
    <div className="overflow-x-auto">
      <table className="border-separate border-spacing-0.5">
        <tbody>
          {SUITS.map(suit => (
            <tr key={suit}>
              {RANKS.map(rank => {
                const card: Card = { rank, suit };
                const isHole = holeCards.some(c => isSame(c, card));
                const isCommunity = communityCards.some(c => isSame(c, card));
                const isUsed = isHole || isCommunity;

                let cardClass = 'w-10 h-13 rounded cursor-pointer transition-all duration-100 flex flex-col items-center justify-between p-0.5 ';
                if (isHole) {
                  cardClass += 'bg-blue-200 border-2 border-blue-500 ring-1 ring-blue-300';
                } else if (isCommunity) {
                  cardClass += 'bg-amber-200 border-2 border-amber-500 ring-1 ring-amber-300';
                } else {
                  cardClass += 'bg-white border border-gray-200 hover:border-gray-400 hover:shadow-sm';
                  if (selectMode === 'hole') cardClass += ' hover:bg-blue-50';
                  else cardClass += ' hover:bg-amber-50';
                }

                return (
                  <td key={rank}>
                    <button
                      onClick={() => onCardClick(card)}
                      className={cardClass}
                      title={`${rank}${SUIT_SYMBOLS[suit]}`}
                    >
                      <span className={`text-xs font-bold leading-none ${isUsed ? SUIT_COLORS[suit] : SUIT_COLORS[suit]}`}>
                        {rank}
                      </span>
                      <span className={`text-base leading-none ${SUIT_COLORS[suit]}`}>
                        {SUIT_SYMBOLS[suit]}
                      </span>
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
