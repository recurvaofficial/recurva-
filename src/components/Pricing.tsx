import React, { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from '../animations/gsap';
import { useReducedMotion } from '../animations/useReducedMotion';
import { pricingTiers, carePlanData, pricingNote } from '../data/pricing';

export const Pricing: React.FC = () => {
  const containerRef = useRef<HTMLElement>(null);
  const specSheetRef = useRef<HTMLDivElement>(null);
  const [currency, setCurrency] = useState<'PKR' | 'USD'>('PKR');
  const prefersReduced = useReducedMotion();

  // Signature motion: columns draw their top rules left to right
  useGSAP(
    () => {
      if (!containerRef.current || prefersReduced) return;
      const topRules = containerRef.current.querySelectorAll('.spec-top-rule');

      gsap.set(topRules, { scaleX: 0, transformOrigin: 'left center' });
      gsap.to(topRules, {
        scaleX: 1,
        duration: 0.4,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: specSheetRef.current,
          start: 'top 85%',
          once: true,
        },
      });
    },
    { scope: containerRef, dependencies: [prefersReduced] }
  );

  return (
    <section
      id="pricing"
      ref={containerRef}
      className="section"
      style={{ backgroundColor: 'var(--color-midnight)', position: 'relative' }}
      aria-labelledby="pricing-heading"
    >
      <div className="container">
        {/* Registration Marks on Panel */}
        <div className="reg-mark tl" />
        <div className="reg-mark tr" />

        {/* Section Header with sheet index and currency toggle */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            flexWrap: 'wrap',
            gap: '24px',
            marginBottom: '48px',
          }}
        >
          <div style={{ maxWidth: '640px' }}>
            <div className="section-index">
              <span className="index-num">03</span> / PRICING
            </div>
            <h2 id="pricing-heading" style={{ marginBottom: '16px' }}>
              Engineering spec sheet<span style={{ color: 'var(--color-lavender)' }}>.</span>
            </h2>
            <p style={{ fontSize: '17px', color: 'var(--color-muted)' }}>
              Lower-middle of the market on purpose: the first goal is a track record, not the maximum fee.
            </p>
          </div>

          {/* Dimension Mark 2 of 3: beside pricing column widths ("340 W") */}
          <div className="dimension-mark" style={{ display: 'none' }}>
            <span>340 W</span>
            <div className="dimension-line" style={{ width: '40px' }} />
          </div>

          {/* Tabular Currency Toggle */}
          <div
            style={{
              display: 'inline-flex',
              backgroundColor: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-pill)',
              padding: '4px',
            }}
          >
            <button
              type="button"
              onClick={() => setCurrency('PKR')}
              style={{
                background: currency === 'PKR' ? 'var(--color-violet)' : 'transparent',
                color: currency === 'PKR' ? '#FFFFFF' : 'var(--color-muted)',
                border: 'none',
                borderRadius: 'var(--radius-pill)',
                padding: '6px 16px',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'background-color 0.2s, color 0.2s',
              }}
            >
              PKR
            </button>
            <button
              type="button"
              onClick={() => setCurrency('USD')}
              style={{
                background: currency === 'USD' ? 'var(--color-violet)' : 'transparent',
                color: currency === 'USD' ? '#FFFFFF' : 'var(--color-muted)',
                border: 'none',
                borderRadius: 'var(--radius-pill)',
                padding: '6px 16px',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'background-color 0.2s, color 0.2s',
              }}
            >
              USD
            </button>
          </div>
        </div>

        {/* Spec Sheet Table-Like Layout (1 column per package, Build column highlighted) */}
        <div
          ref={specSheetRef}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '24px',
            borderBottom: '1px solid var(--color-border)',
            paddingBottom: '32px',
          }}
          className="pricing-spec-grid"
        >
          {pricingTiers.map((tier) => {
            const isBuild = tier.highlighted;
            const price = currency === 'PKR' ? tier.pkrPrice : tier.usdPrice;
            const sub = currency === 'PKR' ? tier.priceSub : tier.usdPriceSub;
            const prefix = currency === 'USD' ? '$' : '';

            return (
              <div
                key={tier.id}
                className="pricing-tier-card"
                style={{
                  position: 'relative',
                  padding: '32px 28px',
                  backgroundColor: 'var(--color-surface)',
                  border: '1px solid var(--color-border)',
                  borderTop: 'none',
                  borderRadius: '0 0 var(--radius-cards) var(--radius-cards)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                {/* Drawn Top Rule: Build column marked with Lavender top rule */}
                <div
                  className="spec-top-rule"
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: isBuild ? '3px' : '1px',
                    backgroundColor: isBuild ? 'var(--color-lavender)' : 'var(--color-border)',
                  }}
                />

                <div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '16px',
                    }}
                  >
                    <span
                      style={{
                        fontFamily: 'var(--font-body)',
                        fontSize: '12px',
                        letterSpacing: '0.12em',
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        color: isBuild ? 'var(--color-lavender)' : 'var(--color-muted)',
                      }}
                    >
                      {tier.name}
                    </span>
                    {isBuild && (
                      <span
                        style={{
                          fontSize: '10px',
                          textTransform: 'uppercase',
                          letterSpacing: '0.1em',
                          fontWeight: 600,
                          backgroundColor: 'var(--color-deep-violet)',
                          color: 'var(--color-mist)',
                          padding: '2px 8px',
                          borderRadius: 'var(--radius-pill)',
                          border: '1px solid var(--color-border)',
                        }}
                      >
                        most chosen
                      </span>
                    )}
                  </div>

                  {/* Price display with tabular figures */}
                  <div
                    style={{
                      fontFamily: 'var(--font-heading)',
                      fontSize: '40px',
                      lineHeight: '44px',
                      fontWeight: 600,
                      color: 'var(--color-text-primary)',
                      marginBottom: '4px',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {prefix}
                    {price.toLocaleString()}
                  </div>

                  <div
                    style={{
                      fontSize: '13px',
                      color: 'var(--color-lavender)',
                      fontWeight: 500,
                      marginBottom: '18px',
                    }}
                  >
                    {sub}
                  </div>

                  <p
                    style={{
                      fontSize: '14px',
                      lineHeight: '22px',
                      color: 'var(--color-muted)',
                      marginBottom: '28px',
                      minHeight: '44px',
                    }}
                  >
                    {tier.description}
                  </p>

                  {/* Spec Row Details */}
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '12px',
                      borderTop: '1px solid var(--color-border)',
                      paddingTop: '20px',
                      marginBottom: '32px',
                    }}
                  >
                    {tier.features.map((feat, i) => (
                      <div
                        key={i}
                        style={{
                          fontSize: '13px',
                          color: 'var(--color-muted)',
                          display: 'flex',
                          alignItems: 'baseline',
                          gap: '10px',
                        }}
                      >
                        <span style={{ color: isBuild ? 'var(--color-lavender)' : 'var(--color-border)' }}>—</span>
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <a
                  href="#final-cta"
                  className={isBuild ? 'btn-primary' : 'btn-secondary'}
                  style={{ width: '100%', justifyContent: 'center', textAlign: 'center' }}
                >
                  Choose {tier.name}
                </a>
              </div>
            );
          })}
        </div>

        {/* Care Plan Row */}
        <div
          className="care-plan-banner"
          style={{
            marginTop: '24px',
            padding: '24px 28px',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '20px',
            backgroundColor: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-cards)',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '6px' }}>
              <span
                style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: '16px',
                  fontWeight: 600,
                  color: 'var(--color-text-primary)',
                  letterSpacing: '0.04em',
                }}
              >
                {carePlanData.name}
              </span>
              <span
                style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: '16px',
                  fontWeight: 600,
                  color: 'var(--color-lavender)',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {currency === 'PKR' ? 'PKR 5,000' : '$30'} / mo
              </span>
            </div>
            <p style={{ fontSize: '14px', color: 'var(--color-muted)', margin: 0 }}>
              {carePlanData.description} — {carePlanData.features}
            </p>
          </div>

          <a
            href="#final-cta"
            className="btn-secondary"
            style={{ padding: '0 20px', height: '40px', fontSize: '13px', whiteSpace: 'nowrap' }}
          >
            Add care plan
          </a>
        </div>

        {/* Technical Guarantee Note */}
        <p
          style={{
            marginTop: '28px',
            textAlign: 'center',
            fontSize: '13px',
            color: 'var(--color-lavender)',
            fontWeight: 500,
            letterSpacing: '0.02em',
          }}
        >
          {pricingNote}
        </p>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .pricing-spec-grid {
            grid-template-columns: 1fr !important;
          }
        }
        @media (max-width: 600px) {
          .pricing-tier-card {
            padding: 24px 18px !important;
          }
          .care-plan-banner {
            flex-direction: column !important;
            align-items: flex-start !important;
            padding: 20px 16px !important;
          }
          .care-plan-banner .btn-secondary {
            width: 100% !important;
            justify-content: center !important;
          }
        }
      `}</style>
    </section>
  );
};
