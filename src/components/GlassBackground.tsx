import React, { Suspense, useState, useEffect, useRef } from 'react';
import { FX_TOKENS } from '../fx/fxTokens';
import { useReducedMotion } from '../animations/useReducedMotion';

interface GlassBackgroundProps {
  className?: string;
  theme?: 'dark' | 'light';
  style?: React.CSSProperties;
}

// Inner component dynamically importing 'shaders/react'
const DynamicShader = React.lazy(async () => {
  try {
    const { Shader, Swirl, ChromaFlow, FlutedGlass } = await import('shaders/react');
    return {
      default: function ShadersCanvas({ theme = 'dark' }: { theme: 'dark' | 'light' }) {
        const isDark = theme === 'dark';
        const cfg = isDark ? FX_TOKENS.shaderDark : FX_TOKENS.shaderLight;

        const formattedStops = [
          { color: cfg.swirlStops[0], position: 0 },
          { color: cfg.swirlStops[1], position: 1 },
        ];

        return (
          <div style={{ width: '100%', height: '100%', position: 'relative' }}>
            <Shader style={{ width: '100%', height: '100%' }}>
              <Swirl
                blend={cfg.blend}
                detail={cfg.detail}
                stops={formattedStops}
                colorA={cfg.swirlStops[0]}
                colorB={cfg.swirlStops[1]}
              />
              <ChromaFlow
                baseColor={cfg.chromaFlow.baseColor}
                downColor={cfg.chromaFlow.downColor}
                leftColor={cfg.chromaFlow.leftColor}
                rightColor={cfg.chromaFlow.rightColor}
                upColor={cfg.chromaFlow.upColor}
              />
              <FlutedGlass
                aberration={cfg.flutedGlass.aberration}
                angle={cfg.flutedGlass.angle}
                frequency={cfg.flutedGlass.frequency}
                highlightColor={cfg.flutedGlass.highlightColor}
                refraction={cfg.flutedGlass.refraction}
                softness={cfg.flutedGlass.softness}
              />
            </Shader>
          </div>
        );
      },
    };
  } catch (err) {
    console.warn('[recurva fx] Shaders module fallback engaged:', err);
    return {
      default: function Fallback() {
        return <div className="fx-glass-fallback" />;
      },
    };
  }
});

export const GlassBackground: React.FC<GlassBackgroundProps> = ({
  className = '',
  theme = 'dark',
  style = {},
}) => {
  const [useFallback, setUseFallback] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    // Hardware check: navigator.hardwareConcurrency < 6 or deviceMemory < 4, or reduced motion
    const nav = navigator as unknown as { hardwareConcurrency?: number; deviceMemory?: number };
    const lowEnd =
      (nav.hardwareConcurrency && nav.hardwareConcurrency < 6) ||
      (nav.deviceMemory && nav.deviceMemory < 4) ||
      prefersReduced;

    if (lowEnd) {
      setUseFallback(true);
      return;
    }

    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) setUseFallback(true);
    } catch {
      setUseFallback(true);
    }
  }, [prefersReduced]);

  return (
    <div
      ref={containerRef}
      className={`fx-glass-bg-container ${className}`}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        pointerEvents: 'none',
        ...style,
      }}
    >
      {useFallback ? (
        <div className="fx-glass-fallback" />
      ) : (
        <Suspense fallback={<div className="fx-glass-fallback" />}>
          <DynamicShader theme={theme} />
        </Suspense>
      )}

      {/* Scrim layer: Midnight 55% in dark theme / Mist 60% in light theme */}
      <div
        className="fx-hero-scrim"
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: theme === 'dark' ? 'rgba(11, 7, 32, 0.55)' : 'rgba(242, 233, 255, 0.60)',
          pointerEvents: 'none',
          transition: 'background-color 0.25s ease',
        }}
      />

      {/* Bottom fade where hero ends into the page background (160px transition) */}
      <div
        className="fx-hero-bottom-fade"
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '160px',
          background:
            theme === 'dark'
              ? 'linear-gradient(to bottom, rgba(11, 7, 32, 0) 0%, rgba(11, 7, 32, 1) 100%)'
              : 'linear-gradient(to bottom, rgba(250, 247, 255, 0) 0%, rgba(250, 247, 255, 1) 100%)',
          pointerEvents: 'none',
        }}
      />
    </div>
  );
};

export default GlassBackground;
