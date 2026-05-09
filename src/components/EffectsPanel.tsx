import React, { useState } from 'react';
import { useAudioStore } from '../store/audioStore';
import { audioEngine } from '../engine/AudioEngine';
import { ToggleSwitch } from './ui/SharedUI';
import * as Icons from 'lucide-react';

const iconMap: Record<string, React.FC<{ size?: number }>> = {
  Crown: Icons.Crown, Waves: Icons.Waves, SlidersHorizontal: Icons.SlidersHorizontal,
  Gauge: Icons.Gauge, Volume2: Icons.Volume2, Maximize2: Icons.Maximize2,
  Zap: Icons.Zap, ShieldCheck: Icons.ShieldCheck, Sparkles: Icons.Sparkles,
  Disc3: Icons.Disc3, ArrowUpDown: Icons.ArrowUpDown, Clock: Icons.Clock,
  Moon: Icons.Moon, Rocket: Icons.Rocket, Sunset: Icons.Sunset,
  Globe: Icons.Globe, Activity: Icons.Activity, Radio: Icons.Radio,
};

const categories = ['Enhancement', 'Transform', 'Generator', 'Creative', 'Cleanup'];

export const EffectsPanel: React.FC = () => {
  const { effects, toggleEffect, updateEffectParam } = useAudioStore();
  const [activeCategory, setActiveCategory] = useState('Enhancement');
  const [expandedEffect, setExpandedEffect] = useState<string | null>(null);

  const filteredEffects = effects.filter((e) => e.category === activeCategory);

  const handleToggle = (id: string) => {
    toggleEffect(id);
    // Rebuild chain after toggle
    setTimeout(() => audioEngine.rebuildChain(), 50);
  };

  const handleParamChange = (effectId: string, paramName: string, value: number) => {
    updateEffectParam(effectId, paramName, value);
    setTimeout(() => audioEngine.rebuildChain(), 100);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Category tabs */}
      <div className="flex gap-1 p-3 pb-2 overflow-x-auto flex-shrink-0">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all cursor-pointer
                       ${activeCategory === cat
                ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30'
                : 'text-text-muted hover:text-text-secondary hover:bg-white/5 border border-transparent'}`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Effects list */}
      <div className="flex-1 overflow-y-auto px-3 pb-3 space-y-2">
        {filteredEffects.map((effect) => {
          const IconComp = iconMap[effect.icon] || Icons.Sparkles;
          const isExpanded = expandedEffect === effect.id;

          return (
            <div
              key={effect.id}
              className={`rounded-xl border transition-all duration-200
                         ${effect.enabled
                  ? 'bg-white/[0.04] border-white/[0.08]'
                  : 'bg-white/[0.02] border-white/[0.04]'}`}
            >
              {/* Effect header */}
              <div className="flex items-center gap-3 px-3 py-2.5">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{
                    background: `${effect.color}15`,
                    border: `1px solid ${effect.color}30`,
                  }}
                >
                  <IconComp size={14} />
                </div>

                <button
                  onClick={() => setExpandedEffect(isExpanded ? null : effect.id)}
                  className="flex-1 text-left cursor-pointer"
                >
                  <span className="text-xs font-semibold text-text-primary">{effect.name}</span>
                </button>

                <ToggleSwitch
                  enabled={effect.enabled}
                  onChange={() => handleToggle(effect.id)}
                  color={effect.color}
                  size="sm"
                />
              </div>

              {/* Expanded params */}
              {isExpanded && (
                <div className="px-3 pb-3 space-y-2 animate-slide-down">
                  {effect.params.map((param) => (
                    <div key={param.name} className="flex items-center gap-3">
                      <span className="text-[10px] text-text-muted w-16 capitalize">{param.name}</span>
                      <input
                        type="range"
                        min={param.min}
                        max={param.max}
                        step={param.step}
                        value={param.value}
                        onChange={(e) => handleParamChange(effect.id, param.name, parseFloat(e.target.value))}
                        className="flex-1 h-4"
                        style={{
                          accentColor: effect.color,
                        }}
                      />
                      <span className="text-[10px] font-mono text-text-secondary w-14 text-right">
                        {param.value}{param.unit || ''}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
