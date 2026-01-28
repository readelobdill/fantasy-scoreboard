
import React from 'react';

type MedalType = 'gold' | 'silver' | 'bronze';

interface MedalIconProps {
  type: MedalType;
  count: number;
}

export const MedalIcon: React.FC<MedalIconProps> = ({ type, count }) => {
  const colors = {
    gold: 'bg-yellow-400 text-yellow-900 border-yellow-500',
    silver: 'bg-slate-300 text-slate-900 border-slate-400',
    bronze: 'bg-orange-500 text-orange-950 border-orange-600'
  };

  return (
    <div className="flex items-center gap-1.5 bg-slate-800/50 px-2 py-1 rounded-md border border-slate-700">
      <div className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] border-2 ${colors[type]}`}>
        {type.charAt(0).toUpperCase()}
      </div>
      <span className="font-semibold text-sm">{count}</span>
    </div>
  );
};
