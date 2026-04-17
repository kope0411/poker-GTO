'use client';

interface Props {
  potSize: number;
  setPotSize: (v: number) => void;
  betToCall: number;
  setBetToCall: (v: number) => void;
  stackSize: number;
  setStackSize: (v: number) => void;
}

function NumInput({ label, value, onChange, min, max, step }: {
  label: string; value: number; onChange: (v: number) => void;
  min: number; max: number; step?: number;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{label}</label>
      <div className="flex items-center gap-2">
        <input
          type="range"
          min={min} max={max} step={step ?? 1} value={value}
          onChange={e => onChange(Number(e.target.value))}
          className="flex-1 accent-yellow-400"
        />
        <input
          type="number"
          min={min} max={max} value={value}
          onChange={e => onChange(Math.max(min, Math.min(max, Number(e.target.value))))}
          className="w-20 bg-gray-800 text-white text-right px-2 py-1 rounded border border-gray-600 text-sm"
        />
      </div>
    </div>
  );
}

export default function GameInputs({ potSize, setPotSize, betToCall, setBetToCall, stackSize, setStackSize }: Props) {
  const spr = stackSize / (potSize || 1);

  return (
    <div className="bg-gray-900 rounded-xl p-4 space-y-4">
      <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Game Info</h2>

      <NumInput label="Pot Size (BB)" value={potSize} onChange={setPotSize} min={0} max={500} step={5} />
      <NumInput label="Bet to Call (BB)" value={betToCall} onChange={setBetToCall} min={0} max={500} step={5} />
      <NumInput label="Stack Size (BB)" value={stackSize} onChange={setStackSize} min={1} max={500} step={5} />

      <div className="flex gap-4 text-xs text-gray-500 pt-1 border-t border-gray-800">
        <span>SPR: <span className={`font-semibold ${spr < 3 ? 'text-red-400' : spr < 7 ? 'text-yellow-400' : 'text-green-400'}`}>{spr.toFixed(1)}</span></span>
        {potSize > 0 && betToCall > 0 && (
          <span>Pot Odds: <span className="font-semibold text-white">{((betToCall / (betToCall + potSize)) * 100).toFixed(0)}%</span></span>
        )}
      </div>
    </div>
  );
}
