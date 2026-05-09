import React from 'react';
import { useAudioStore } from '../store/audioStore';
import { audioEngine } from '../engine/AudioEngine';
import { creativeModes } from '../engine/creativeModes';

export const CreativeModesPanel: React.FC = () => {
  const { activeCreativeMode, setActiveCreativeMode, toggleEffect, updateEffectParam } = useAudioStore();

  const applyMode = (mode: typeof creativeModes[0]) => {
    const store = useAudioStore.getState();

    if (activeCreativeMode === mode.id) {
      // Deactivate: disable all effects that were part of this mode
      const modeEffectIds = Object.keys(mode.effects);
      modeEffectIds.forEach((effectId) => {
        const effect = store.effects.find((e) => e.id === effectId);
        if (effect?.enabled) {
          toggleEffect(effectId);
        }
      });
      setActiveCreativeMode(null);
    } else {
      // First deactivate previous mode if any
      if (activeCreativeMode) {
        const prevMode = creativeModes.find((m) => m.id === activeCreativeMode);
        if (prevMode) {
          Object.keys(prevMode.effects).forEach((effectId) => {
            const effect = store.effects.find((e) => e.id === effectId);
            if (effect?.enabled) {
              toggleEffect(effectId);
            }
          });
        }
      }

      // Apply new mode
      Object.entries(mode.effects).forEach(([effectId, params]) => {
        // Enable effect if not already
        const effect = useAudioStore.getState().effects.find((e) => e.id === effectId);
        if (effect && !effect.enabled) {
          toggleEffect(effectId);
        }
        // Set params
        Object.entries(params).forEach(([paramName, value]) => {
          updateEffectParam(effectId, paramName, value);
        });
      });

      setActiveCreativeMode(mode.id);
    }

    // Rebuild effect chain
    setTimeout(() => audioEngine.rebuildChain(), 100);
  };

  return (
    <div className="flex flex-col h-full p-3">
      <h3 className="text-xs font-semibold text-text-secondary mb-1 px-1">AI Creative Modes</h3>
      <p className="text-[10px] text-text-muted mb-3 px-1">One-click AI presets that transform your sound</p>

      <div className="flex-1 overflow-y-auto space-y-2">
        {creativeModes.map((mode) => {
          const isActive = activeCreativeMode === mode.id;

          return (
            <button
              key={mode.id}
              onClick={() => applyMode(mode)}
              className={`w-full rounded-xl p-3 text-left transition-all duration-200 cursor-pointer
                         ${isActive
                  ? 'border-2'
                  : 'bg-white/[0.02] border border-white/[0.05] hover:bg-white/[0.04] hover:border-white/[0.08]'}`}
              style={isActive ? {
                background: `${mode.color}10`,
                borderColor: `${mode.color}50`,
                boxShadow: `0 0 15px ${mode.color}15`,
              } : undefined}
            >
              <div className="flex items-center gap-3">
                <span className="text-xl">{mode.icon}</span>
                <div className="flex-1 min-w-0">
                  <p className={`text-xs font-semibold ${isActive ? 'text-text-primary' : 'text-text-primary'}`}>
                    {mode.name}
                  </p>
                  <p className="text-[10px] text-text-muted truncate">{mode.description}</p>
                </div>
                {isActive && (
                  <div
                    className="w-2 h-2 rounded-full animate-glow-pulse"
                    style={{ background: mode.color, boxShadow: `0 0 8px ${mode.color}` }}
                  />
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
