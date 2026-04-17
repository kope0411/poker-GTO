'use client';

import { Card, Suit } from '@/lib/types';

const SUIT_SYMBOLS: Record<Suit, string> = {
  spades: '♠',
  hearts: '♥',
  diamonds: '♦',
  clubs: '♣',
};

const SUIT_COLORS: Record<Suit, string> = {
  spades: 'text-slate-900',
  clubs: 'text-slate-900',
  hearts: 'text-red-600',
  diamonds: 'text-red-600',
};

interface Props {
  card: Card;
  size?: 'sm' | 'md' | 'lg';
  highlight?: 'hole' | 'community';
}

export default function CardDisplay({ card, size = 'md', highlight }: Props) {
  const sizeClasses = {
    sm: 'w-9 h-12 text-xs',
    md: 'w-12 h-16 text-sm',
    lg: 'w-16 h-22 text-base',
  };

  const borderClass = highlight === 'hole'
    ? 'border-2 border-blue-400 shadow-blue-400/50 shadow-md'
    : highlight === 'community'
    ? 'border-2 border-amber-400 shadow-amber-400/50 shadow-md'
    : 'border border-gray-300';

  return (
    <div className={`${sizeClasses[size]} ${borderClass} bg-white rounded-lg flex flex-col items-center justify-between p-1 select-none`}>
      <span className={`font-bold leading-none ${SUIT_COLORS[card.suit]}`}>{card.rank}</span>
      <span className={`text-lg leading-none ${SUIT_COLORS[card.suit]}`}>{SUIT_SYMBOLS[card.suit]}</span>
      <span className={`font-bold leading-none rotate-180 ${SUIT_COLORS[card.suit]}`}>{card.rank}</span>
    </div>
  );
}

export function EmptyCardSlot({ type }: { type: 'hole' | 'community' }) {
  const borderClass = type === 'hole'
    ? 'border-2 border-dashed border-blue-600/40'
    : 'border-2 border-dashed border-amber-600/40';
  return (
    <div className={`w-12 h-16 ${borderClass} rounded-lg flex items-center justify-center text-gray-600 text-xs`}>
      ?
    </div>
  );
}
