'use client';

import { useState } from 'react';
import { Card, Position } from '@/lib/types';
import CardDisplay, { EmptyCardSlot } from '@/components/CardDisplay';
import CardGrid from '@/components/CardGrid';
import PositionSelector from '@/components/PositionSelector';
import GameInputs from '@/components/GameInputs';
import GTOPanel from '@/components/GTOPanel';
import { analyzeGTO } from '@/lib/gtoEngine';

type SelectMode = 'hole' | 'community';

function isSame(a: Card, b: Card) {
  return a.rank === b.rank && a.suit === b.suit;
}

export default function Home() {
  const [holeCards, setHoleCards] = useState<Card[]>([]);
  const [communityCards, setCommunityCards] = useState<Card[]>([]);
  const [position, setPosition] = useState<Position>('BTN');
  const [potSize, setPotSize] = useState(100);
  const [betToCall, setBetToCall] = useState(0);
  const [stackSize, setStackSize] = useState(200);
  const [selectMode, setSelectMode] = useState<SelectMode>('hole');

  const handleCardClick = (card: Card) => {
    const inHole = holeCards.some(c => isSame(c, card));
    const inCommunity = communityCards.some(c => isSame(c, card));

    if (inHole) { setHoleCards(prev => prev.filter(c => !isSame(c, card))); return; }
    if (inCommunity) { setCommunityCards(prev => prev.filter(c => !isSame(c, card))); return; }

    if (selectMode === 'hole' && holeCards.length < 2) {
      setHoleCards(prev => [...prev, card]);
    } else if (selectMode === 'community' && communityCards.length < 5) {
      setCommunityCards(prev => [...prev, card]);
    }
  };

  const handleReset = () => { setHoleCards([]); setCommunityCards([]); };

  const result = holeCards.length === 2
    ? analyzeGTO({ holeCards, communityCards, position, potSize, betToCall, stackSize })
    : null;

  const street =
    communityCards.length === 0 ? 'Pre-Flop' :
    communityCards.length === 3 ? 'Flop' :
    communityCards.length === 4 ? 'Turn' : 'River';

  return (
    <main className="min-h-screen bg-gray-950 text-white">
      <div className="max-w-5xl mx-auto px-4 py-6 space-y-4">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-black text-yellow-400 tracking-wide">♠ POKER GTO ADVISOR ♠</h1>
          <p className="text-gray-500 text-sm mt-1">Texas Hold'em · Game Theory Optimal Strategy</p>
        </div>

        {/* Card display row */}
        <div className="bg-gray-900 rounded-xl p-4 flex flex-wrap gap-6 items-start">
          <div>
            <p className="text-xs font-semibold text-blue-400 uppercase tracking-wider mb-2">Hole Cards</p>
            <div className="flex gap-2">
              {[0, 1].map(i =>
                holeCards[i]
                  ? <CardDisplay key={i} card={holeCards[i]} highlight="hole" />
                  : <EmptyCardSlot key={i} type="hole" />
              )}
            </div>
          </div>

          <div className="flex flex-col justify-end">
            <span className={`px-3 py-1 rounded-full text-xs font-bold ${
              communityCards.length === 0 ? 'bg-gray-700 text-gray-300' : 'bg-green-800 text-green-300'
            }`}>{street}</span>
          </div>

          <div>
            <p className="text-xs font-semibold text-amber-400 uppercase tracking-wider mb-2">Community Cards</p>
            <div className="flex gap-2">
              {[0, 1, 2, 3, 4].map(i =>
                communityCards[i]
                  ? <CardDisplay key={i} card={communityCards[i]} highlight="community" />
                  : <EmptyCardSlot key={i} type="community" />
              )}
            </div>
          </div>
        </div>

        {/* Card picker */}
        <div className="bg-gray-900 rounded-xl p-4">
          <div className="flex flex-wrap items-center gap-3 mb-3">
            <span className="text-xs text-gray-400 font-semibold">Select:</span>
            <button
              onClick={() => setSelectMode('hole')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                selectMode === 'hole'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              Hole Cards ({holeCards.length}/2)
            </button>
            <button
              onClick={() => setSelectMode('community')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                selectMode === 'community'
                  ? 'bg-amber-600 text-white shadow-md shadow-amber-500/20'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              Community Cards ({communityCards.length}/5)
            </button>
            <button
              onClick={handleReset}
              className="ml-auto px-3 py-1 rounded-lg text-xs bg-gray-800 text-gray-400 hover:bg-gray-700 border border-gray-700"
            >
              Reset Cards
            </button>
          </div>
          <CardGrid
            holeCards={holeCards}
            communityCards={communityCards}
            onCardClick={handleCardClick}
            selectMode={selectMode}
          />
        </div>

        {/* Position + Game Inputs */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <PositionSelector position={position} onChange={setPosition} />
          <GameInputs
            potSize={potSize} setPotSize={setPotSize}
            betToCall={betToCall} setBetToCall={setBetToCall}
            stackSize={stackSize} setStackSize={setStackSize}
          />
        </div>

        {/* GTO Output */}
        <GTOPanel result={result} />
      </div>
    </main>
  );
}
