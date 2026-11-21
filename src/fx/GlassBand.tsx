import React, { Suspense, useState, useEffect } from 'react';
import { FX_TOKENS } from './fxTokens';

interface GlassBandProps {
  className?: string;
  style?: React.CSSProperties;
  forceFallback?: boolean;
}

// Inner component dynamically importing 'shaders/react'
const DynamicShader = React.lazy(async () => {
  try {
    const { Shader, Swirl, ChromaFlow, FlutedGlass } = await import('shaders/react');
    return {
      default: function ShadersCanvas() {
        const { swirlBlend, swirlDetail, swirlStops, chromaFlow, flutedGlass } = FX_TOKENS.shader;
        // Transform swirlStops tuple to ColorStop array expected by shaders library
        const formattedStops = [
          { color: swirlStops[0], position: 0 },
          { color: swirlStops[1], position: 1 },
        ];

        return (
          <div style={{ width: '100%', height: '100%', position: 'relative' }}>
            <Shader style={{ width: '100%', height: '100%' }}>
              <Swirl
                blend={swirlBlend}
                detail={swirlDetail}
                stops={formattedStops}
                colorA={swirlStops[0]}
                colorB={swirlStops[1]}
              />
              <ChromaFlow
                baseColor={chromaFlow.baseColor}
                downColor={chromaFlow.downColor}
                leftColor={chromaFlow.leftColor}
                rightColor={chromaFlow.rightColor}
                upColor={chromaFlow.upColor}
              />
              <FlutedGlass
                aberration={flutedGlass.aberration}
                angle={flutedGlass.angle}
                frequency={flutedGlass.frequency}
                highlightColor={flutedGlass.highlightColor}
                refraction={flutedGlass.refraction}
                softness={flutedGlass.softness}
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
        return <div className="fx-glass-band-fallback" />;
      },
    };
  }
});

export const GlassBand: React.FC<GlassBandProps> = ({ className = '', style = {}, forceFallback = false }) => {
  const [hasWebGL, setHasWebGL] = useState(true);

  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) setHasWebGL(false);
    } catch {
      setHasWebGL(false);
    }
  }, []);

  const showFallback = forceFallback || !hasWebGL;

  return (
    <div
      className={`fx-glass-band-wrapper ${className}`}
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
        ...style,
      }}
    >
      {showFallback ? (
        <div className="fx-glass-band-fallback" />
      ) : (
        <Suspense fallback={<div className="fx-glass-band-fallback" />}>
          <DynamicShader />
        </Suspense>
      )}
    </div>
  );
};

export default GlassBand;
