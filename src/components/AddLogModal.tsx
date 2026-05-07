import React, { useState } from 'react';
import { db } from '@/services/db';
import { simulateGeneration, UNIT_RATE_INR, EXPORT_RATE_INR } from '@/lib/utils';
import { X } from 'lucide-react';
import { format } from 'date-fns';

export function AddLogModal({ onClose }: { onClose: () => void }) {
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [weather, setWeather] = useState<'sunny' | 'cloudy' | 'partly_cloudy'>('sunny');
  const [consumption, setConsumption] = useState('');
  const [generation, setGeneration] = useState('');
  const [isSimulating, setIsSimulating] = useState(false);

  const handleSimulate = () => {
    setIsSimulating(true);
    setTimeout(() => {
      const generated = simulateGeneration(weather);
      setGeneration(generated.toFixed(1));
      setIsSimulating(false);
    }, 400); // Small delay for effect
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!generation || !consumption) return;

    const genVal = parseFloat(generation);
    const conVal = parseFloat(consumption);
    
    // Calculate net. 
    // If generation < consumption, netKwh > 0 (bought from grid).
    // If generation > consumption, netKwh < 0 (exported to grid).
    const netKwh = conVal - genVal;
    
    let savings = 0;
    let exportTotal = 0;

    if (netKwh > 0) {
      // Used all generated solar, bought the rest.
      savings = genVal * UNIT_RATE_INR; 
    } else {
      // Used solar to cover all consumption, exported the rest.
      savings = conVal * UNIT_RATE_INR; 
      exportTotal = Math.abs(netKwh) * EXPORT_RATE_INR;
    }

    try {
      // Check if entry exists for this date, if so update it, else add
      const existing = await db.dailyLogs.where('date').equals(date).first();
      
      const entry = {
        date,
        generationKwh: genVal,
        consumptionKwh: conVal,
        netKwh,
        savingsTotal: savings,
        exportTotal,
        weather
      };

      if (existing && existing.id) {
        await db.dailyLogs.update(existing.id, entry);
      } else {
        await db.dailyLogs.add(entry);
      }
      onClose();
    } catch (err) {
      console.error("Error saving log:", err);
      alert("Failed to save log.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center bg-black/60 backdrop-blur-sm p-0 sm:p-4">
      <div className="w-full max-w-md bg-[#121212] border-t sm:border border-[#333] rounded-t-2xl sm:rounded-2xl p-6 shadow-2xl animate-in fade-in slide-in-from-bottom-10 duration-200">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-white uppercase tracking-wide">Log Daily Reading</h2>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-white rounded-full hover:bg-[#222]">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Date</label>
            <input 
              type="date"
              value={date}
              max={format(new Date(), 'yyyy-MM-dd')}
              onChange={(e) => setDate(e.target.value)}
              className="w-full p-3 rounded-md focus:ring-1 focus:ring-yellow-400 transition-all font-mono"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Weather Condition</label>
            <div className="grid grid-cols-3 gap-2">
              {(['sunny', 'partly_cloudy', 'cloudy'] as const).map(w => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setWeather(w)}
                  className={`p-2 text-xs font-bold uppercase rounded-md transition-all ${weather === w ? 'bg-yellow-400 text-black' : 'bg-[#222] text-gray-400 hover:bg-[#333]'}`}
                >
                  {w.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex justify-between items-end mb-2">
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider">Generation (kWh)</label>
              <button 
                type="button" 
                onClick={handleSimulate}
                disabled={isSimulating}
                className="text-xs text-yellow-400 hover:text-yellow-300 font-bold uppercase tracking-wider disabled:opacity-50"
              >
                {isSimulating ? 'Simulating...' : 'Auto-Simulate'}
              </button>
            </div>
            <input 
              type="number"
              step="0.1"
              min="0"
              value={generation}
              onChange={(e) => setGeneration(e.target.value)}
              placeholder="e.g. 14.5"
              className="w-full p-3 rounded-md focus:ring-1 focus:ring-yellow-400 transition-all font-mono text-xl"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Consumption (kWh)</label>
            <input 
              type="number"
              step="0.1"
              min="0"
              value={consumption}
              onChange={(e) => setConsumption(e.target.value)}
              placeholder="e.g. 18.2"
              className="w-full p-3 rounded-md focus:ring-1 focus:ring-yellow-400 transition-all font-mono text-xl"
              required
            />
            <p className="text-[10px] text-gray-500 mt-2 uppercase tracking-wide">Enter the total units consumed by your household.</p>
          </div>

          <button 
            type="submit"
            className="w-full bg-yellow-400 text-black font-bold uppercase tracking-widest py-4 rounded-md mt-6 hover:bg-yellow-300 transition-colors"
          >
            Save Reading
          </button>
        </form>
      </div>
    </div>
  );
}
