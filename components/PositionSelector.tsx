'use client';

import { Position } from '@/lib/types';

const POSITIONS: { id: Position; desc: string }[] = [
  { id: 'UTG', desc: 'Under the Gun' },
  { id: 'HJ',  desc: 'Hijack' },
  { id: 'CO',  desc: 'Cutoff' },
  { id: 'BTN', desc: 'Button' },
  { id: 'SB',  desc: 'Small Blind' },
  { id: 'BB',  desc: 'Big Blind' },
];

interface Props {
  position: Position;
  onChange: (p: Position) => void;
}

export default function PositionSelector({ position, onChange }: Props) {
  const current = POSITIONS.find(p => p.id === position);
  return (
    <div className="bg-gray-900 rounded-2xl p-4 space-y-3">
      <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest">自分のポジション</h2>
      <div className="grid grid-cols-3 gap-2">
        {POSITIONS.map(pos => (
          <button
            key={pos.id}
            onClick={() => onChange(pos.id)}
            className={`py-3 rounded-xl text-sm font-bold transition-all active:scale-95 ${
              position === pos.id
                ? 'bg-yellow-400 text-gray-900 shadow-lg shadow-yellow-400/30'
                : 'bg-gray-800 text-gray-300 border border-gray-700'
            }`}
          >
            {pos.id}
          </button>
        ))}
      </div>
      <p className="text-xs text-center text-gray-500">
        {current?.id} — {current?.desc}
      </p>
    </div>
  );
}
