export type Rank = '2'|'3'|'4'|'5'|'6'|'7'|'8'|'9'|'T'|'J'|'Q'|'K'|'A';
export type Suit = 'spades'|'hearts'|'diamonds'|'clubs';
export type Position = 'UTG'|'HJ'|'CO'|'BTN'|'SB'|'BB';

export interface Card {
  rank: Rank;
  suit: Suit;
}

export interface GameState {
  holeCards: Card[];
  communityCards: Card[];
  position: Position;
  villainPosition: Position | null;
  potSize: number;
  betToCall: number;
  stackSize: number;
}

export interface GTOResult {
  foldFreq: number;
  callFreq: number;
  raiseFreq: number;
  primaryAction: 'fold'|'call'|'raise';
  equity: number;
  potOdds: number;
  handName: string;
  reasoning: string[];
}
