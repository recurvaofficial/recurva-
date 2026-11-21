import React, { useRef, useState } from 'react';
import { ScrollTrigger } from '../animations/gsap';
import { faqData } from '../data/faq';

export const FAQ: React.FC = () => {
  const containerRef = useRef<HTMLElement>(null);
  const [openId, setOpenId] = useState<string | null>(faqData[0]?.id || null);

  const toggleAccordion = (id: string) => {
    const next = openId === id ? null : id;
    setOpenId(next);

    // Call ScrollTrigger.refresh() after the 300ms grid-template-rows animation completes
    setTimeout(() => {
      ScrollTrigger.refresh();
    }, 320);
  };

  return (
    <section
      id="faq"
      ref={containerRef}
      className="section"
      style={{ backgroundColor: 'var(--color-midnight)', position: 'relative' }}
      aria-labelledby="faq-heading"
    >
      <div className="container">
        {/* Registration Marks on Panel */}
        <div className="reg-mark tl" />
        <div className="reg-mark tr" />

        {/* Section Header: Left-aligned with sheet index */}
        <div style={{ maxWidth: '640px', marginBottom: '48px' }}>
          <div className="section-index">
            <span className="index-num">06</span> / FAQ
          </div>
          <h2 id="faq-heading" style={{ marginBottom: '16px' }}>
            Frequently asked questions<span style={{ color: 'var(--color-lavender)' }}>.</span>
          </h2>
          <p style={{ fontSize: '17px', color: 'var(--color-muted)' }}>
            Transparent answers on how we collaborate, deliver code, and handle payments.
          </p>
        </div>

        {/* Ruled Accordion List (Hairlines instead of isolated cards) */}
        <div
          style={{
            maxWidth: '880px',
            borderTop: '1px solid var(--color-border)',
            borderBottom: '1px solid var(--color-border)',
          }}
        >
          {faqData.map((item, idx) => {
            const isOpen = openId === item.id;

            return (
              <div
                key={item.id}
                style={{
                  borderBottom: idx < faqData.length - 1 ? '1px solid var(--color-border)' : 'none',
                  backgroundColor: isOpen ? 'var(--color-surface)' : 'transparent',
                  transition: 'background-color 0.2s ease',
                }}
              >
                {/* Accordion Header Button */}
                <button
                  type="button"
                  onClick={() => toggleAccordion(item.id)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-answer-${item.id}`}
                  id={`faq-btn-${item.id}`}
                  style={{
                    width: '100%',
                    padding: '24px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '16px',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    textAlign: 'left',
                    color: 'var(--color-text-primary)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <span
                      style={{
                        fontSize: '11px',
                        color: 'var(--color-lavender)',
                        fontVariantNumeric: 'tabular-nums',
                        fontFamily: 'var(--font-body)',
                      }}
                    >
                      0{idx + 1}
                    </span>
                    <span
                      style={{
                        fontFamily: 'var(--font-heading)',
                        fontSize: '18px',
                        fontWeight: 600,
                        lineHeight: '26px',
                        color: isOpen ? 'var(--color-lavender)' : 'var(--color-text-primary)',
                        transition: 'color 0.2s ease',
                      }}
                    >
                      {item.question}
                    </span>
                  </div>

                  {/* Drafting Crosshair that rotates 45deg */}
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: '24px',
                      height: '24px',
                      transform: isOpen ? 'rotate(45deg)' : 'rotate(0deg)',
                      transition: 'transform 0.2s ease',
                      flexShrink: 0,
                      color: isOpen ? 'var(--color-lavender)' : 'var(--color-muted)',
                    }}
                    aria-hidden="true"
                  >
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                      <path d="M7 1V13M1 7H13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                  </span>
                </button>

                {/* Accordion Panel via grid-template-rows */}
                <div
                  id={`faq-answer-${item.id}`}
                  role="region"
                  aria-labelledby={`faq-btn-${item.id}`}
                  style={{
                    display: 'grid',
                    gridTemplateRows: isOpen ? '1fr' : '0fr',
                    transition: 'grid-template-rows 0.3s ease',
                  }}
                >
                  <div style={{ overflow: 'hidden' }}>
                    <div
                      style={{
                        padding: '0 16px 24px 44px',
                        fontSize: '15px',
                        lineHeight: '24px',
                        color: 'var(--color-muted)',
                      }}
                    >
                      {item.answer}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
