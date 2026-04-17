'use client';

import { Position } from '@/lib/types';

const POSITIONS: { id: Position; label: string; desc: string }[] = [
  { id: 'UTG', label: 'UTG', desc: 'Under the Gun' },
  { id: 'HJ',  label: 'HJ',  desc: 'Hijack' },
  { id: 'CO',  label: 'CO',  desc: 'Cutoff' },
  { id: 'BTN', label: 'BTN', desc: 'Button' },
  { id: 'SB',  label: 'SB',  desc: 'Small Blind' },
  { id: 'BB',  label: 'BB',  desc: 'Big Blind' },
];

// Approximate clock positions for a 6-handed table
const TABLE_SPOTS: Record<Position, { x: number; y: number }> = {
  BTN: { x: 82, y: 50 },
  CO:  { x: 64, y: 18 },
  HJ:  { x: 36, y: 18 },
  UTG: { x: 18, y: 50 },
  SB:  { x: 36, y: 80 },
  BB:  { x: 64, y: 80 },
};

interface Props {
  position: Position;
  onChange: (p: Position) => void;
}

export default function PositionSelector({ position, onChange }: Props) {
  return (
    <div className="bg-gray-900 rounded-xl p-4">
      <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Position</h2>
      <div className="relative w-full" style={{ paddingBottom: '60%' }}>
        {/* Table felt */}
        <div className="absolute inset-4 bg-green-800 rounded-full border-4 border-green-900 flex items-center justify-center">
          <span className="text-green-600 text-xs font-semibold opacity-50">Texas Hold'em</span>
        </div>
        {/* Position buttons */}
        {POSITIONS.map(pos => {
          const { x, y } = TABLE_SPOTS[pos.id];
          const isActive = position === pos.id;
          return (
            <button
              key={pos.id}
              onClick={() => onChange(pos.id)}
              style={{ left: `${x}%`, top: `${y}%`, transform: 'translate(-50%, -50%)' }}
              className={`absolute px-2 py-1 rounded-lg text-xs font-bold transition-all ${
                isActive
                  ? 'bg-yellow-400 text-gray-900 shadow-lg shadow-yellow-400/30 scale-110'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
              title={pos.desc}
            >
              {pos.label}
            </button>
          );
        })}
      </div>
      <p className="text-center text-xs text-gray-500 mt-1">
        Selected: <span className="text-yellow-400 font-semibold">{position} ({POSITIONS.find(p => p.id === position)?.desc})</span>
      </p>
    </div>
  );
}
