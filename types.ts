export interface StockMovement {
  id: string;
  date: string; // ISO 8601 date string
  type: 'entrada' | 'salida';
  quantityBottles: number;
  reason: string;
  internalDocument?: string;
}

export interface Wine {
  id: string;
  name: string;
  winery: string;
  varietal: string;
  year: number;
  stockBottles: number;
  price: number;
  notes: string;
  bottleVolumeML: number;
  bottlesPerCase: number;
  imageUrl?: string;
  movementHistory: StockMovement[];
}

export type TabId = 'inventory' | 'add' | 'stats' | 'ai_search';

export interface Tab {
    id: TabId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
}