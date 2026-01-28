
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { FANTASY_TEAMS, POINT_VALUES } from './constants';
import { CountryMedals, TeamScore, GroundingSource } from './types';
import { fetchOlympicMedals } from './services/geminiService';
import { MedalIcon } from './components/MedalIcon';
import { ChevronDown, ChevronUp, RefreshCw, ExternalLink, Trophy, Info, Calendar } from 'lucide-react';

const App: React.FC = () => {
  const [medalData, setMedalData] = useState<CountryMedals[]>([]);
  const [sources, setSources] = useState<GroundingSource[]>([]);
  const [eventName, setEventName] = useState<string>("Fantasy Winter Games");
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedTeamId, setExpandedTeamId] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchOlympicMedals();
      setMedalData(result.data);
      setSources(result.sources);
      setEventName(result.eventName);
      setLastUpdated(new Date());
    } catch (err) {
      setError("Failed to fetch latest scores. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const teamScores: TeamScore[] = useMemo(() => {
    return FANTASY_TEAMS.map(team => {
      const countryBreakdown = team.countries.map(countryName => {
        const found = medalData.find(m => m.name.toLowerCase() === countryName.toLowerCase());
        return found || { name: countryName, gold: 0, silver: 0, bronze: 0 };
      });

      const totals = countryBreakdown.reduce((acc, curr) => ({
        gold: acc.gold + curr.gold,
        silver: acc.silver + curr.silver,
        bronze: acc.bronze + curr.bronze
      }), { gold: 0, silver: 0, bronze: 0 });

      const points = (totals.gold * POINT_VALUES.GOLD) + 
                     (totals.silver * POINT_VALUES.SILVER) + 
                     (totals.bronze * POINT_VALUES.BRONZE);

      return {
        team,
        totalPoints: points,
        medalCount: totals,
        countryBreakdown: countryBreakdown.sort((a, b) => {
          const pointsA = (a.gold * 5 + a.silver * 3 + a.bronze);
          const pointsB = (b.gold * 5 + b.silver * 3 + b.bronze);
          return pointsB - pointsA;
        })
      };
    }).sort((a, b) => b.totalPoints - a.totalPoints);
  }, [medalData]);

  const toggleTeamExpand = (id: string) => {
    setExpandedTeamId(expandedTeamId === id ? null : id);
  };

  return (
    <div className="min-h-screen pb-20 px-4 md:px-8 max-w-5xl mx-auto">
      {/* Header */}
      <header className="py-8 flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800 mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Calendar className="w-4 h-4 text-indigo-400" />
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-400/80">
              {loading ? "Searching for event..." : "Active Event Results"}
            </span>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
            {eventName}
          </h1>
          <p className="text-slate-400 mt-2 flex items-center gap-2">
            <Trophy className="w-4 h-4 text-yellow-500" />
            Gold: 5 pts | Silver: 3 pts | Bronze: 1 pt
          </p>
        </div>
        <div className="flex flex-col items-start md:items-end gap-2">
          {lastUpdated && (
            <span className="text-xs text-slate-500 italic">
              Last updated: {lastUpdated.toLocaleTimeString()}
            </span>
          )}
          <button 
            onClick={loadData}
            disabled={loading}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 transition-colors px-4 py-2 rounded-lg font-semibold text-sm shadow-lg shadow-indigo-900/20"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            {loading ? 'Fetching Scores...' : 'Refresh Standings'}
          </button>
        </div>
      </header>

      {/* Main Scoreboard */}
      <main>
        {error && (
          <div className="bg-red-900/20 border border-red-500/50 text-red-200 p-4 rounded-xl mb-6 flex items-center gap-3">
            <Info className="w-5 h-5 flex-shrink-0" />
            <p className="text-sm">{error}</p>
          </div>
        )}

        <div className="space-y-4">
          {loading && medalData.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-500">
              <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mb-4" />
              <p>Gathering Olympic results from Google Search...</p>
            </div>
          ) : (
            teamScores.map((score, index) => (
              <div 
                key={score.team.id}
                className={`bg-slate-900 border transition-all duration-200 rounded-2xl overflow-hidden shadow-xl
                  ${expandedTeamId === score.team.id ? 'border-indigo-500/50 ring-1 ring-indigo-500/20' : 'border-slate-800 hover:border-slate-700'}
                `}
              >
                {/* Team Summary Row */}
                <div 
                  className="p-4 md:p-6 cursor-pointer flex items-center gap-4 md:gap-6"
                  onClick={() => toggleTeamExpand(score.team.id)}
                >
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center font-bold text-slate-400">
                    {index + 1}
                  </div>
                  
                  <div className="flex-grow">
                    <h3 className="text-lg md:text-xl font-bold text-white leading-tight">
                      {score.team.name}
                    </h3>
                    <div className="flex items-center gap-3 mt-1 overflow-x-auto no-scrollbar pb-1">
                      <MedalIcon type="gold" count={score.medalCount.gold} />
                      <MedalIcon type="silver" count={score.medalCount.silver} />
                      <MedalIcon type="bronze" count={score.medalCount.bronze} />
                    </div>
                  </div>

                  <div className="text-right flex-shrink-0">
                    <div className="text-3xl font-black text-indigo-400">{score.totalPoints}</div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Points</div>
                  </div>

                  <div className="flex-shrink-0 text-slate-600">
                    {expandedTeamId === score.team.id ? <ChevronUp /> : <ChevronDown />}
                  </div>
                </div>

                {/* Expanded Details */}
                {expandedTeamId === score.team.id && (
                  <div className="bg-slate-950/50 border-t border-slate-800 px-4 py-6 md:px-12 animate-in fade-in slide-in-from-top-2 duration-300">
                    <h4 className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-4 px-2">
                      Country Breakdown
                    </h4>
                    <div className="space-y-3">
                      {score.countryBreakdown.map((country) => (
                        <div key={country.name} className="flex items-center justify-between p-3 rounded-xl bg-slate-900/50 border border-slate-800/50">
                          <span className="font-semibold text-slate-200">{country.name}</span>
                          <div className="flex gap-4">
                            <div className="flex items-center gap-1.5 min-w-[30px] justify-end">
                              <div className="w-3 h-3 rounded-full bg-yellow-400" />
                              <span className="text-sm font-medium">{country.gold}</span>
                            </div>
                            <div className="flex items-center gap-1.5 min-w-[30px] justify-end">
                              <div className="w-3 h-3 rounded-full bg-slate-300" />
                              <span className="text-sm font-medium">{country.silver}</span>
                            </div>
                            <div className="flex items-center gap-1.5 min-w-[30px] justify-end">
                              <div className="w-3 h-3 rounded-full bg-orange-500" />
                              <span className="text-sm font-medium">{country.bronze}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </main>

      {/* Sources Footer */}
      {sources.length > 0 && (
        <footer className="mt-12 p-6 bg-slate-900/50 border border-slate-800 rounded-2xl">
          <h5 className="text-sm font-bold text-slate-400 flex items-center gap-2 mb-4">
            <ExternalLink className="w-4 h-4" />
            Data Sources (Google Search Grounding)
          </h5>
          <ul className="space-y-2">
            {sources.map((source, i) => (
              <li key={i}>
                <a 
                  href={source.uri} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-xs text-blue-400 hover:text-blue-300 transition-colors block truncate"
                >
                  {source.title || source.uri}
                </a>
              </li>
            ))}
          </ul>
        </footer>
      )}

      {/* Info Modal/Drawer - Persistent CTA on Mobile */}
      <div className="fixed bottom-0 left-0 right-0 p-4 md:hidden pointer-events-none">
        <button 
          onClick={loadData}
          disabled={loading}
          className="w-full bg-indigo-600 active:scale-95 text-white py-4 rounded-2xl shadow-2xl font-bold flex items-center justify-center gap-3 pointer-events-auto shadow-indigo-500/20"
        >
          <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Live Scores
        </button>
      </div>
    </div>
  );
};

export default App;
