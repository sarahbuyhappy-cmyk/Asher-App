
export interface GameItem {
  id: number;
  name: string;
  frequency: number; // Hz
}

export type GameState = 
  | 'IDLE' 
  | 'DEMO' // Computer showing sequence
  | 'INPUT' // User playing
  | 'SUCCESS' 
  | 'ERROR';