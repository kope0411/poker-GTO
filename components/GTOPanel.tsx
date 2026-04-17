'use client';

import { GTOResult } from '@/lib/types';

interface Props {
  result: GTOResult | null;
}

const ACTION_COLORS = {
  fold:  { bg: 'bg-red-600',   ring: 'ring-red-500',   text: 'text-red-400',   bar: 'bg-red-500' },
  call:  { bg: 'bg-yellow-500',ring: 'ring-yellow-400', text: 'text-yellow-400',bar: 'bg-yellow-400' },
  raise: { bg: 'bg-green-600', ring: 'ring-green-500',  text: 'text-green-400', bar: 'bg-green-500' },
};

function FreqBar({ label, freq, action }: { label: string; freq: number; action: 'fold'|'call'|'raise' }) {
  const c = ACTION_COLORS[action];
  return (
    <div className="flex-1 flex flex-col gap-1">
      <div className="flex justify-between text-xs text-gray-400">
        <span className="font-semibold uppercase">{label}</span>
        <span className={`font-bold ${c.text}`}>{freq}%</span>
      </div>
      <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
        <div
          className={`h-full ${c.bar} rounded-full transition-all duration-500`}
          style={{ width: `${freq}%` }}
        />
      </div>
    </div>
  );
}

export default function GTOPanel({ result }: Props) {
  if (!result) {
    return (
      <div className="bg-gray-900 rounded-xl p-6 text-center text-gray-500 text-sm">
        Select your 2 hole cards to get a GTO recommendation.
      </div>
    );
  }

  const primary = result.primaryAction;
  const c = ACTION_COLORS[primary];

  return (
    <div className="bg-gray-900 rounded-xl p-5 space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">GTO Recommendation</h2>
        <span className="text-xs text-gray-500">{result.handName}</span>
      </div>

      {/* Primary action badge */}
      <div className={`${c.bg} ${c.ring} ring-2 rounded-xl py-4 text-center`}>
        <p className="text-white text-xs uppercase tracking-widest mb-1 opacity-80">Primary Action</p>
        <p className="text-white text-4xl font-black tracking-wide uppercase">{primary}</p>
      </div>

      {/* Frequency bars */}
      <div className="flex gap-3">
        <FreqBar label="Fold"  freq={result.foldFreq}  action="fold"  />
        <FreqBar label="Call"  freq={result.callFreq}  action="call"  />
        <FreqBar label="Raise" freq={result.raiseFreq} action="raise" />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-gray-800 rounded-lg p-3">
          <p className="text-xs text-gray-500 mb-1">Estimated Equity</p>
          <p className={`text-xl font-bold ${result.equity > 0.5 ? 'text-green-400' : 'text-red-400'}`}>
            {(result.equity * 100).toFixed(0)}%
          </p>
        </div>
        <div className="bg-gray-800 rounded-lg p-3">
          <p className="text-xs text-gray-500 mb-1">Pot Odds</p>
          <p className="text-xl font-bold text-white">
            {result.potOdds > 0 ? `${(result.potOdds * 100).toFixed(0)}%` : '—'}
          </p>
        </div>
      </div>

      {/* Reasoning */}
      <div className="bg-gray-800/50 rounded-lg p-3 space-y-1">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Analysis</p>
        {result.reasoning.map((r, i) => (
          <p key={i} className="text-xs text-gray-300 leading-relaxed">• {r}</p>
        ))}
      </div>
    </div>
  );
}
