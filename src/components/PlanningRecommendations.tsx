import React, { useState } from 'react';
import { Sparkles, CheckCircle2, AlertTriangle, AlertCircle, Info, Filter } from 'lucide-react';
import { PlanningRecommendation, RecommendationCategory } from '../types';
import { WeatherIcon } from './WeatherIcon';

interface PlanningRecommendationsProps {
  recommendations: PlanningRecommendation[];
}

export const PlanningRecommendations: React.FC<PlanningRecommendationsProps> = ({
  recommendations,
}) => {
  const [activeCategory, setActiveCategory] = useState<RecommendationCategory | 'all'>('all');

  const categories: Array<{ id: RecommendationCategory | 'all'; label: string }> = [
    { id: 'all', label: 'All Smart Tips' },
    { id: 'outdoor', label: 'Outdoor Activities' },
    { id: 'attire', label: 'Outfit & Rain Gear' },
    { id: 'health', label: 'Health & UV' },
    { id: 'commute', label: 'Commute & Travel' },
  ];

  const filtered =
    activeCategory === 'all'
      ? recommendations
      : recommendations.filter((r) => r.category === activeCategory);

  const getTypeStyle = (type: PlanningRecommendation['type']) => {
    switch (type) {
      case 'success':
        return {
          bg: 'bg-emerald-500/10 border-emerald-500/30',
          badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
          iconColor: 'text-emerald-400',
          IconComponent: CheckCircle2,
        };
      case 'warning':
        return {
          bg: 'bg-amber-500/10 border-amber-500/30',
          badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
          iconColor: 'text-amber-400',
          IconComponent: AlertTriangle,
        };
      case 'danger':
        return {
          bg: 'bg-rose-500/10 border-rose-500/30',
          badge: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
          iconColor: 'text-rose-400',
          IconComponent: AlertCircle,
        };
      default:
        return {
          bg: 'bg-sky-500/10 border-sky-500/30',
          badge: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
          iconColor: 'text-sky-400',
          IconComponent: Info,
        };
    }
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xl">
      {/* Title & Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-sky-500/20 text-sky-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="text-xl font-bold text-white tracking-tight">
              Intelligent Planning Recommendations
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Automated, context-aware suggestions generated for current forecast
          </p>
        </div>

        {/* Category Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-3 py-1.5 rounded-xl border transition-all whitespace-nowrap font-medium ${
                activeCategory === cat.id
                  ? 'bg-sky-500 text-white border-sky-400 shadow-md shadow-sky-500/20'
                  : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:bg-slate-700 hover:text-white'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Recommendations Cards Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((item) => {
            const style = getTypeStyle(item.type);
            const StatusIcon = style.IconComponent;

            return (
              <div
                key={item.id}
                className={`p-4 sm:p-5 rounded-2xl border ${style.bg} backdrop-blur-sm transition-all duration-200 hover:scale-[1.01] flex flex-col justify-between`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2">
                      <div className={`p-2 rounded-xl bg-slate-900/80 ${style.iconColor}`}>
                        <WeatherIcon name={item.icon} className="w-5 h-5" />
                      </div>
                      <h4 className="font-bold text-slate-100 text-base">{item.title}</h4>
                    </div>

                    <span
                      className={`shrink-0 px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${style.badge}`}
                    >
                      {item.tag}
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed mt-2 pl-1">
                    {item.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-400 font-medium">
                  <span className="capitalize text-slate-400">Category: {item.category}</span>
                  <div className="flex items-center gap-1">
                    <StatusIcon className={`w-3.5 h-3.5 ${style.iconColor}`} />
                    <span className="capitalize">{item.type} Advice</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="p-8 text-center text-slate-400 text-sm bg-slate-800/40 rounded-2xl border border-slate-700/50">
          No recommendations available for this category right now.
        </div>
      )}
    </div>
  );
};
