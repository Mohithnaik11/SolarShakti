import Dexie, { type EntityTable } from 'dexie';

export interface DailyLog {
  id?: number; 
  date: string; // YYYY-MM-DD
  generationKwh: number;
  consumptionKwh: number;
  netKwh: number; // positive means consumption was higher, negative means export
  savingsTotal: number; // How much was saved by not buying from grid
  exportTotal: number; // How much was earned by exporting to grid
  weather: 'sunny' | 'cloudy' | 'partly_cloudy';
}

const db = new Dexie('SuryaShaktiDB') as Dexie & {
  dailyLogs: EntityTable<
    DailyLog,
    'id'
  >;
};

db.version(1).stores({
  dailyLogs: '++id, date'
});

export type { DailyLog as default };
export { db };
