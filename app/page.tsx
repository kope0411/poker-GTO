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
  const [villainPosition, setVillainPosition] = useState<Position | null>(null);
  const [potSize, setPotSize] = useState(10);
  const [betToCall, setBetToCall] = useState(0);
  const [stackSize, setStackSize] = useState(100);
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
    ? analyzeGTO({ holeCards, communityCards, position, villainPosition, potSize, betToCall, stackSize })
    : null;

  const street =
    communityCards.length === 0 ? 'Pre-Flop' :
    communityCards.length === 3 ? 'Flop' :
    communityCards.length === 4 ? 'Turn' : 'River';

  return (
    <main className="min-h-screen bg-gray-950 text-white pb-8">
      <div className="max-w-lg mx-auto px-3 py-4 space-y-3">

        {/* Header */}
        <div className="text-center py-1">
          <h1 className="text-2xl font-black text-yellow-400 tracking-wide">♠ GTO ADVISOR ♠</h1>
          <p className="text-gray-600 text-xs mt-0.5">Texas Hold'em · 6-handed</p>
        </div>

        {/* Street + Cards */}
        <div className="bg-gray-900 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className={`text-xs font-bold px-3 py-1 rounded-full ${
              communityCards.length === 0 ? 'bg-gray-700 text-gray-300' : 'bg-green-800 text-green-300'
            }`}>{street}</span>
            <button
              onClick={handleReset}
              className="text-xs text-gray-500 border border-gray-700 px-3 py-1 rounded-full hover:bg-gray-800 active:scale-95"
            >
              カードリセット
            </button>
          </div>

          <div className="flex gap-4 items-start">
            <div>
              <p className="text-xs text-blue-400 font-semibold mb-1.5">ホールカード</p>
              <div className="flex gap-1.5">
                {[0, 1].map(i =>
                  holeCards[i]
                    ? <CardDisplay key={i} card={holeCards[i]} highlight="hole" />
                    : <EmptyCardSlot key={i} type="hole" />
                )}
              </div>
            </div>
            <div>
              <p className="text-xs text-amber-400 font-semibold mb-1.5">コミュニティカード</p>
              <div className="flex gap-1">
                {[0, 1, 2, 3, 4].map(i =>
                  communityCards[i]
                    ? <CardDisplay key={i} card={communityCards[i]} highlight="community" size="sm" />
                    : <EmptyCardSlot key={i} type="community" />
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Card picker */}
        <div className="bg-gray-900 rounded-2xl p-4">
          <div className="flex gap-2 mb-3">
            <button
              onClick={() => setSelectMode('hole')}
              className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all active:scale-95 ${
                selectMode === 'hole'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                  : 'bg-gray-800 text-gray-400 border border-gray-700'
              }`}
            >
              ホールカード ({holeCards.length}/2)
            </button>
            <button
              onClick={() => setSelectMode('community')}
              className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all active:scale-95 ${
                selectMode === 'community'
                  ? 'bg-amber-600 text-white shadow-md shadow-amber-500/20'
                  : 'bg-gray-800 text-gray-400 border border-gray-700'
              }`}
            >
              コミュニティ ({communityCards.length}/5)
            </button>
          </div>
          <CardGrid
            holeCards={holeCards}
            communityCards={communityCards}
            onCardClick={handleCardClick}
            selectMode={selectMode}
          />
        </div>

        {/* Position */}
        <PositionSelector position={position} onChange={(p) => {
          setPosition(p);
          if (villainPosition === p) setVillainPosition(null);
        }} />

        {/* Scenario inputs */}
        <GameInputs
          myPosition={position}
          villainPosition={villainPosition}
          setVillainPosition={setVillainPosition}
          potSize={potSize} setPotSize={setPotSize}
          betToCall={betToCall} setBetToCall={setBetToCall}
          stackSize={stackSize} setStackSize={setStackSize}
        />

        {/* GTO Output */}
        <GTOPanel result={result} />
      </div>
    </main>
  );
}
