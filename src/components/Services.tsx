import React, { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from '../animations/gsap';
import { useReducedMotion } from '../animations/useReducedMotion';
import { servicesData } from '../data/services';

export const Services: React.FC = () => {
  const containerRef = useRef<HTMLElement>(null);
  const rowsRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  // Signature motion: rows draw their hairlines left to right (scaleX)
  useGSAP(
    () => {
      if (!containerRef.current || prefersReduced) return;
      const hairlines = containerRef.current.querySelectorAll('.service-hairline');

      gsap.set(hairlines, { scaleX: 0, transformOrigin: 'left center' });

      gsap.to(hairlines, {
        scaleX: 1,
        duration: 0.4,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: rowsRef.current,
          start: 'top 85%',
          once: true,
        },
      });
    },
    { scope: containerRef, dependencies: [prefersReduced] }
  );

  const featuredService = servicesData[0]; // Business websites (Featured boxed panel)
  const listServices = servicesData.slice(1); // 5 ruled list rows

  return (
    <section
      id="services"
      ref={containerRef}
      className="section"
      style={{ backgroundColor: 'var(--color-midnight)', position: 'relative' }}
      aria-labelledby="services-heading"
    >
      <div className="container">
        {/* Registration Marks on Panel */}
        <div className="reg-mark tl" />
        <div className="reg-mark tr" />

        {/* Section Header: Left-aligned with sheet index */}
        <div style={{ maxWidth: '640px', marginBottom: '56px' }}>
          <div className="section-index">
            <span className="index-num">01</span> / SERVICES
          </div>
          <h2 id="services-heading" style={{ marginBottom: '16px' }}>
            What recurva sells today<span style={{ color: 'var(--color-lavender)' }}>.</span>
          </h2>
          <p style={{ fontSize: '17px', color: 'var(--color-muted)' }}>
            Only services that vibe coding and design skills can deliver well right now.
          </p>
        </div>

        {/* Asymmetric Ruled List + Featured Box Layout (5 / 7 column split) */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(280px, 1fr) minmax(340px, 1.4fr)',
            gap: '40px',
            alignItems: 'start',
          }}
          className="services-layout-grid"
        >
          {/* Left Column: Featured Service Box with registration marks */}
          <div
            className="card-surface featured-service-card"
            style={{
              position: 'relative',
              padding: '36px 32px',
              backgroundColor: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-cards)',
            }}
          >
            <div className="reg-mark tl" />
            <div className="reg-mark br" />

            <div
              style={{
                fontSize: '11px',
                fontFamily: 'var(--font-body)',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: 'var(--color-lavender)',
                fontWeight: 600,
                marginBottom: '16px',
              }}
            >
              FEATURED DISCIPLINE
            </div>

            <h3 style={{ fontSize: '26px', lineHeight: '32px', marginBottom: '14px', fontWeight: 600 }}>
              {featuredService.title}
            </h3>

            <p style={{ fontSize: '15px', lineHeight: '24px', color: 'var(--color-muted)', marginBottom: '32px' }}>
              {featuredService.description}
            </p>

            <div
              style={{
                borderTop: '1px solid var(--color-border)',
                paddingTop: '20px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span
                style={{
                  fontSize: '13px',
                  fontWeight: 600,
                  color: 'var(--color-lavender)',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {featuredService.fromPrice}
              </span>
              <a
                href="#final-cta"
                className="btn-secondary"
                style={{ height: '38px', padding: '0 16px', fontSize: '13px' }}
              >
                Inquire
              </a>
            </div>
          </div>

          {/* Right Column: Ruled List with drawing hairlines and hover step */}
          <div ref={rowsRef} style={{ display: 'flex', flexDirection: 'column' }}>
            {listServices.map((service, idx) => (
              <div key={service.id} style={{ position: 'relative' }}>
                {/* Hairline rule */}
                <div
                  className="service-hairline"
                  style={{
                    width: '100%',
                    height: '1px',
                    backgroundColor: 'var(--color-border)',
                  }}
                />

                {/* Service Row */}
                <div
                  className="service-row service-row-item"
                  style={{
                    padding: '24px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '20px',
                    transition: 'background-color 0.2s ease, padding-left 0.2s ease',
                    cursor: 'pointer',
                    borderRadius: '8px',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'var(--color-surface)';
                    e.currentTarget.style.paddingLeft = '24px';
                    const arrow = e.currentTarget.querySelector('.service-arrow') as HTMLElement | null;
                    if (arrow) arrow.style.transform = 'translateX(4px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                    e.currentTarget.style.paddingLeft = '16px';
                    const arrow = e.currentTarget.querySelector('.service-arrow') as HTMLElement | null;
                    if (arrow) arrow.style.transform = 'translateX(0)';
                  }}
                >
                  <div style={{ flexGrow: 1, paddingRight: '16px' }} className="service-row-text">
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        marginBottom: '6px',
                      }}
                    >
                      <span
                        style={{
                          fontSize: '11px',
                          color: 'var(--color-muted)',
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        0{idx + 2}
                      </span>
                      <h4
                        style={{
                          fontFamily: 'var(--font-heading)',
                          fontSize: '18px',
                          fontWeight: 600,
                          color: 'var(--color-text-primary)',
                        }}
                      >
                        {service.title}
                      </h4>
                    </div>
                    <p style={{ fontSize: '14px', lineHeight: '22px', color: 'var(--color-muted)', margin: 0 }}>
                      {service.description}
                    </p>
                  </div>

                  <div className="service-row-price" style={{ display: 'flex', alignItems: 'center', gap: '16px', flexShrink: 0 }}>
                    <span
                      style={{
                        fontSize: '13px',
                        color: 'var(--color-lavender)',
                        fontWeight: 500,
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {service.fromPrice}
                    </span>
                    {/* Hand-drawn SVG arrow */}
                    <svg
                      className="service-arrow"
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="var(--color-muted)"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{ transition: 'transform 0.2s ease', flexShrink: 0 }}
                      aria-hidden="true"
                    >
                      <line x1="5" y1="12" x2="19" y2="12" />
                      <polyline points="12 5 19 12 12 19" />
                    </svg>
                  </div>
                </div>
              </div>
            ))}
            {/* Bottom hairline */}
            <div
              className="service-hairline"
              style={{
                width: '100%',
                height: '1px',
                backgroundColor: 'var(--color-border)',
              }}
            />
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 860px) {
          .services-layout-grid {
            grid-template-columns: 1fr !important;
            gap: 32px !important;
          }
        }
        @media (max-width: 600px) {
          .featured-service-card {
            padding: 24px 18px !important;
          }
          .service-row-item {
            flex-direction: column !important;
            align-items: flex-start !important;
            gap: 12px !important;
            padding: 20px 14px !important;
          }
          .service-row-text {
            padding-right: 0 !important;
          }
          .service-row-price {
            align-self: flex-start !important;
          }
        }
      `}</style>
    </section>
  );
};
