import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/services/db';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { format, subDays } from 'date-fns';

export function Report() {
  const past30DaysLogs = useLiveQuery(
    async () => {
      const thirtyDaysAgo = subDays(new Date(), 30);
      return await db.dailyLogs
        .where('date')
        .aboveOrEqual(format(thirtyDaysAgo, 'yyyy-MM-dd'))
        .toArray();
    },
    []
  );

  const data = past30DaysLogs?.map(log => ({
    date: format(new Date(log.date), 'dd MMM'),
    savings: log.savingsTotal,
    export: log.exportTotal,
    net: log.savingsTotal + log.exportTotal
  })) || [];

  return (
    <div className="p-4 space-y-6">
      <div className="bg-[#121212] rounded-2xl p-6 border border-[#222]">
        <h2 className="text-xl font-bold text-white uppercase tracking-wide mb-2">30-Day Savings</h2>
        <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-6">Net Savings (INR)</p>
        
        <div className="h-64 w-full">
          {data.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#222" vertical={false} />
                <XAxis 
                  dataKey="date" 
                  stroke="#555" 
                  fontSize={10} 
                  tickMargin={10}
                  tickFormatter={(val) => val.split(' ')[0]} // Only show day part if too crowded
                />
                <YAxis stroke="#555" fontSize={10} tickFormatter={(val) => `₹${val}`} />
                <Tooltip 
                  cursor={{ fill: '#222' }}
                  contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #333', borderRadius: '8px' }}
                  itemStyle={{ color: '#fff', fontSize: '12px' }}
                  labelStyle={{ color: '#999', fontSize: '10px', marginBottom: '4px' }}
                />
                <Bar dataKey="savings" name="Saved" stackId="a" fill="#10b981" radius={[0, 0, 4, 4]} />
                <Bar dataKey="export" name="Exported" stackId="a" fill="#Facc15" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-full text-gray-500 text-sm">
              No data available yet. Add logs to see your savings.
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-4">
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest px-2">History List</h3>
        {past30DaysLogs?.slice().reverse().map(log => (
          <div key={log.id} className="bg-[#121212] rounded-xl p-4 border border-[#222] flex justify-between items-center">
            <div>
              <p className="text-sm font-bold text-white">{format(new Date(log.date), 'dd MMM yyyy')}</p>
              <div className="flex gap-3 mt-1">
                <span className="text-[10px] text-yellow-400 flex items-center gap-1">Gen: {log.generationKwh}</span>
                <span className="text-[10px] text-gray-400 flex items-center gap-1">Con: {log.consumptionKwh}</span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm font-mono font-bold text-green-400">+₹{(log.savingsTotal + log.exportTotal).toFixed(0)}</p>
              {log.netKwh < 0 && <span className="text-[10px] bg-yellow-400/10 text-yellow-400 px-2 py-0.5 rounded-full">Exported</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
