/* TypeScript type definitions — bina build step ke type safety.
   Ye file browser me load nahi hoti; editor (VS Code) is se
   galtiyan pehle pakadta hai. Asal code classic JS hi rehta hai
   taake file:// single-file bhi chale. Naya item type add karo
   to yahan bhi likho. */
type ItemType = 'candle'|'zone'|'line'|'arrow'|'pen'|'text'|'fib'|
  'trade'|'wave'|'label'|'image'|'voice'|'volume'|'pool';
interface BoardItem {
  id: string; type: ItemType;
  x?: number; y?: number; x2?: number; y2?: number;
  w?: number; h?: number; color?: string; locked?: boolean;
  text?: string; bull?: boolean;
  open?: number; high?: number; low?: number; close?: number;
  entry?: number; tp?: number; sl?: number; qty?: number;
  levels?: Array<{v:number; show:boolean; color:string}>;
  [key: string]: unknown;
}
interface BoardPage {
  id: string; name: string; items: BoardItem[];
  panX: number; panY: number; scale: number;
}
