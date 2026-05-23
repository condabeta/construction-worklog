export interface WorkType {
  id: number;
  name: string;
  unit: string;
}

export interface WorkEntry {
  id: number;
  date: string;
  workTypeId: number;
  workType: WorkType;
  volume: number;
  executor: string;
  createdAt: string;
  updatedAt: string;
}

export interface WorkEntryPayload {
  date: string;
  workTypeId: number;
  volume: number;
  executor: string;
}
