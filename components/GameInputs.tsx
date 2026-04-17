'use client';

import { Position } from '@/lib/types';

const ALL_POSITIONS: Position[] = ['UTG', 'HJ', 'CO', 'BTN', 'SB', 'BB'];

interface Props {
  myPosition: Position;
  villainPosition: Position | null;
  setVillainPosition: (p: Position | null) => void;
  potSize: number;
  setPotSize: (v: number) => void;
  betToCall: number;
  setBetToCall: (v: number) => void;
  stackSize: number;
  setStackSize: (v: number) => void;
}

function SliderInput({ label, value, onChange, min, max, step }: {
  label: string; value: number; onChange: (v: number) => void;
  min: number; max: number; step?: number;
}) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-baseline">
        <label className="text-sm font-medium text-gray-300">{label}</label>
        <div className="flex items-center gap-1">
          <input
            type="number"
            min={min} max={max} value={value}
            onChange={e => onChange(Math.max(min, Math.min(max, Number(e.target.value))))}
            className="w-20 bg-gray-800 text-white text-right px-2 py-1 rounded-lg border border-gray-600 text-sm font-bold"
          />
          <span className="text-gray-500 text-xs">BB</span>
        </div>
      </div>
      <input
        type="range"
        min={min} max={max} step={step ?? 1} value={value}
        onChange={e => onChange(Number(e.target.value))}
        className="w-full h-2 accent-yellow-400 cursor-pointer"
      />
    </div>
  );
}

export default function GameInputs({
  myPosition, villainPosition, setVillainPosition,
  potSize, setPotSize, betToCall, setBetToCall, stackSize, setStackSize,
}: Props) {
  const spr = stackSize / (potSize || 1);
  const potOdds = potSize > 0 && betToCall > 0 ? betToCall / (betToCall + potSize) : null;

  return (
    <div className="bg-gray-900 rounded-2xl p-4 space-y-5">
      <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest">シナリオ設定</h2>

      <div className="space-y-2">
        <p className="text-sm font-medium text-gray-300">誰がベットしてきた？</p>
        <div className="grid grid-cols-3 gap-2">
          {ALL_POSITIONS.filter(p => p !== myPosition).map(pos => (
            <button
              key={pos}
              onClick={() => setVillainPosition(villainPosition === pos ? null : pos)}
              className={`py-3 rounded-xl text-sm font-bold transition-all active:scale-95 ${
                villainPosition === pos
                  ? 'bg-red-600 text-white shadow-lg shadow-red-600/30'
                  : 'bg-gray-800 text-gray-300 border border-gray-700'
              }`}
            >
              {pos}
            </button>
          ))}
        </div>
        <button
          onClick={() => setVillainPosition(null)}
          className={`w-full py-2 rounded-xl text-sm font-medium transition-all active:scale-95 ${
            villainPosition === null
              ? 'bg-gray-600 text-white'
              : 'bg-gray-800 text-gray-500 border border-gray-700'
          }`}
        >
          ベットなし（自分が先に動く）
        </button>
      </div>

      <div className="border-t border-gray-800" />

      <SliderInput label="ポットサイズ（相手のベット込み合計）" value={potSize} onChange={setPotSize} min={0} max={500} step={5} />
      <SliderInput label="相手のベット額（自分がコールする額）" value={betToCall} onChange={setBetToCall} min={0} max={500} step={5} />
      <SliderInput label="自分のスタック" value={stackSize} onChange={setStackSize} min={1} max={500} step={5} />

      <div className="bg-gray-800/60 rounded-xl px-4 py-3 flex flex-wrap gap-4 text-xs">
        <div>
          <span className="text-gray-500">SPR </span>
          <span className={`font-bold ${spr < 3 ? 'text-red-400' : spr < 7 ? 'text-yellow-400' : 'text-green-400'}`}>
            {spr.toFixed(1)}
          </span>
        </div>
        {potOdds !== null && (
          <div>
            <span className="text-gray-500">ポットオッズ </span>
            <span className="font-bold text-white">{(potOdds * 100).toFixed(0)}%</span>
          </div>
        )}
        {betToCall > 0 && potSize > 0 && (
          <div>
            <span className="text-gray-500">コール後ポット </span>
            <span className="font-bold text-white">{potSize + betToCall}BB</span>
          </div>
        )}
      </div>
    </div>
  );
}
