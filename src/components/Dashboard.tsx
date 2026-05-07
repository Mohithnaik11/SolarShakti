import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/services/db';
import { Plus, Zap, ArrowDown, ArrowUp, Activity } from 'lucide-react';
import { format } from 'date-fns';
import { useState } from 'react';
import { AddLogModal } from './AddLogModal';

export function Dashboard() {
  const [showModal, setShowModal] = useState(false);
  const today = format(new Date(), 'yyyy-MM-dd');
  
  // Using useLiveQuery to subscribe to Dexie DB changes
  const todayLog = useLiveQuery(
    () => db.dailyLogs.where('date').equals(today).first(),
    [today]
  );

  const past30DaysStats = useLiveQuery(
    async () => {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      
      const logs = await db.dailyLogs
        .where('date')
        .aboveOrEqual(format(thirtyDaysAgo, 'yyyy-MM-dd'))
        .toArray();
      
      const totalGen = logs.reduce((sum, log) => sum + log.generationKwh, 0);
      const totalCons = logs.reduce((sum, log) => sum + log.consumptionKwh, 0);
      const totalSavings = logs.reduce((sum, log) => sum + log.savingsTotal, 0);
      const totalExport = logs.reduce((sum, log) => sum + log.exportTotal, 0);
      
      return { totalGen, totalCons, totalSavings, totalExport, count: logs.length };
    },
    []
  );

  const calculateScore = (gen: number, cons: number) => {
    if (cons === 0) return 100;
    return Math.min(100, Math.round((gen / cons) * 100));
  };

  const getScoreCategory = (score: number) => {
    if (score <= 40) return { label: 'Dependent', color: 'text-red-400', progressColor: 'stroke-red-400' };
    if (score <= 70) return { label: 'Transitioning', color: 'text-orange-400', progressColor: 'stroke-orange-400' };
    return { label: 'Independent', color: 'text-green-400', progressColor: 'stroke-green-400' };
  };

  const todayScore = todayLog ? calculateScore(todayLog.generationKwh, todayLog.consumptionKwh) : 0;
  const scoreCat = getScoreCategory(todayScore);

  const currentMonthSavings = past30DaysStats?.totalSavings || 0;
  const currentMonthExport = past30DaysStats?.totalExport || 0;

  return (
    <div className="p-4 space-y-6">
      
      {/* Score Section */}
      <section className="bg-[#121212] rounded-2xl p-6 border border-[#222]">
        <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-6">Today's Independence</h2>
        
        <div className="flex flex-col items-center">
          <div className="relative w-48 h-48 flex items-center justify-center">
            {/* Background Circle */}
            <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="45" className="stroke-[#222]" strokeWidth="8" fill="none" />
              {/* Progress Circle (Yellow) */}
              <circle 
                cx="50" cy="50" r="45" 
                className={`transition-all duration-1000 ease-out fill-none stroke-yellow-400`} 
                strokeWidth="8" 
                strokeDasharray={`${2 * Math.PI * 45}`}
                strokeDashoffset={2 * Math.PI * 45 * (1 - (todayScore / 100))}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-5xl font-mono font-bold tracking-tighter">{todayScore}<span className="text-2xl text-gray-500">%</span></span>
              <span className={`text-xs font-bold uppercase mt-2 ${scoreCat.color}`}>{scoreCat.label}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Today's Stats */}
      <section className="grid grid-cols-2 gap-4">
        <div className="bg-[#121212] rounded-2xl p-4 border border-[#222]">
          <div className="flex items-center gap-2 mb-2 text-yellow-400">
            <Zap className="w-4 h-4" />
            <h3 className="text-[10px] font-bold uppercase tracking-wider">Generated</h3>
          </div>
          <p className="text-3xl font-mono font-bold">{todayLog?.generationKwh || 0} <span className="text-xs text-gray-500">kWh</span></p>
        </div>
        <div className="bg-[#121212] rounded-2xl p-4 border border-[#222]">
          <div className="flex items-center gap-2 mb-2 text-gray-400">
            <Activity className="w-4 h-4" />
            <h3 className="text-[10px] font-bold uppercase tracking-wider">Consumed</h3>
          </div>
          <p className="text-3xl font-mono font-bold">{todayLog?.consumptionKwh || 0} <span className="text-xs text-gray-500">kWh</span></p>
        </div>
      </section>

      {/* Export / Deficit Alert */}
      {todayLog && (
        <section className={`rounded-xl p-4 border flex items-center gap-4 ${todayLog.netKwh < 0 ? 'bg-yellow-400/10 border-yellow-400/20 text-yellow-400' : 'bg-red-500/10 border-red-500/20 text-red-400'}`}>
           {todayLog.netKwh < 0 ? <ArrowUp className="w-6 h-6 flex-shrink-0" /> : <ArrowDown className="w-6 h-6 flex-shrink-0" />}
           <div>
             <h4 className="text-[11px] font-bold uppercase tracking-wider">{todayLog.netKwh < 0 ? 'Grid Export' : 'Grid Import'}</h4>
             <p className="text-lg font-mono font-bold">{Math.abs(todayLog.netKwh).toFixed(1)} kWh</p>
           </div>
        </section>
      )}

      {/* 30-Day Totals */}
      <section className="bg-[#121212] rounded-2xl p-5 border border-[#222]">
        <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Past 30 Days</h2>
        <div className="flex justify-between items-end border-b border-[#222] pb-4 mb-4">
          <div>
            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Money Saved</p>
            <p className="text-2xl font-mono font-bold text-green-400">₹{currentMonthSavings.toFixed(0)}</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Export Earned</p>
            <p className="text-xl font-mono font-bold text-yellow-400">₹{currentMonthExport.toFixed(0)}</p>
          </div>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="w-full flex items-center justify-center gap-2 bg-[#222] hover:bg-[#333] text-white py-3 rounded-lg font-bold text-xs uppercase tracking-wider transition-colors"
        >
          <Plus className="w-4 h-4" /> Add Today's Reading
        </button>
      </section>

      {showModal && <AddLogModal onClose={() => setShowModal(false)} />}
    </div>
  );
}
