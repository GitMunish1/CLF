export type RoomType = 'room' | 'lab' | 'staff' | 'washroom' | 'utility' | 'lobby' | 'stairs' | 'sitting';

export interface Room {
  id: string;
  name: string;
  type: RoomType;
  side: 'LHS' | 'RHS' | 'center';
  level: number;
  description?: string;
}

export interface NavStep {
  instruction: string;
  type: 'move' | 'turn' | 'arrive';
  roomContext?: string;
}
