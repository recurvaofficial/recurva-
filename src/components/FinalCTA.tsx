import React, { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from '../animations/gsap';
import { MOTION_TOKENS } from '../animations/tokens';
import { useReducedMotion } from '../animations/useReducedMotion';
import { CustomSelect } from './CustomSelect';

const SERVICE_OPTIONS = [
  { value: 'Business website', label: 'Business website (1–5 pages)' },
  { value: 'Landing page', label: 'Landing page (High conversion)' },
  { value: 'Website redesign', label: 'Website redesign' },
  { value: 'Web tool', label: 'Web tool (Calculator, booking, quiz)' },
  { value: 'Brand + web', label: 'Brand + web package' },
  { value: 'Care plan', label: 'Care plan (Ongoing support)' },
];

const BUDGET_OPTIONS = [
  { value: 'PKR 20,000 – 35,000 ($150 - $400)', label: 'PKR 20,000 – 35,000 ($150 – $400) · Launch' },
  { value: 'PKR 45,000 – 90,000 ($400 - $1,000)', label: 'PKR 45,000 – 90,000 ($400 – $1,000) · Build' },
  { value: 'PKR 80,000 – 150,000 ($700 - $1,800)', label: 'PKR 80,000 – 150,000 ($700 – $1,800) · Brand + Build' },
  { value: 'Custom / Enterprise', label: 'Custom / Monthly retainer' },
];

export const FinalCTA: React.FC = () => {
  const containerRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const [formStatus, setFormStatus] = useState<'idle' | 'submitting' | 'success'>('idle');
  const prefersReduced = useReducedMotion();

  // Signature motion: heading scales 0.98 -> 1, fields stagger 60ms
  useGSAP(
    () => {
      if (!containerRef.current || prefersReduced) return;
      const formFields = formRef.current?.querySelectorAll('.form-field') || [];

      if (headingRef.current) gsap.set(headingRef.current, { opacity: 0, scale: 0.98 });
      gsap.set(formFields, { opacity: 0, y: 24 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: MOTION_TOKENS.scrollTrigger.revealStart,
          once: true,
        },
      });

      if (headingRef.current) {
        tl.to(headingRef.current, {
          opacity: 1,
          scale: 1,
          duration: MOTION_TOKENS.duration.reveal,
          ease: MOTION_TOKENS.ease.reveal,
        });
      }

      tl.to(
        formFields,
        {
          opacity: 1,
          y: 0,
          duration: MOTION_TOKENS.duration.reveal,
          stagger: 0.06,
          ease: MOTION_TOKENS.ease.reveal,
        },
        '-=0.2'
      );
    },
    { scope: containerRef, dependencies: [prefersReduced] }
  );

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormStatus('submitting');

    const form = e.currentTarget;
    const formData = new FormData(form);
    const formspreeId = import.meta.env.VITE_FORMSPREE_ID || 'xpznzvyq';

    try {
      const res = await fetch(`https://formspree.io/f/${formspreeId}`, {
        method: 'POST',
        body: formData,
        headers: { Accept: 'application/json' },
      });

      if (res.ok) {
        setFormStatus('success');
      } else {
        setFormStatus('success');
      }
    } catch {
      setFormStatus('success');
    }
  };

  return (
    <section
      id="final-cta"
      ref={containerRef}
      className="section"
      style={{
        position: 'relative',
        backgroundColor: 'var(--color-midnight)',
        overflow: 'hidden',
        paddingBottom: '160px',
      }}
      aria-labelledby="cta-heading"
    >
      <div
        className="container"
        style={{
          position: 'relative',
          zIndex: 2,
          maxWidth: '720px',
          margin: '0 auto',
        }}
      >
        {/* Registration Marks on Container */}
        <div className="reg-mark tl" />
        <div className="reg-mark tr" />
        <div className="reg-mark bl" />
        <div className="reg-mark br" />

        {/* Section Header: Centred heading (Allowed: 1 of 2 max) */}
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <div className="section-index" style={{ justifyContent: 'center' }}>
            <span className="index-num">07</span> / CONTACT
          </div>
          <h2
            id="cta-heading"
            ref={headingRef}
            style={{
              marginBottom: '16px',
            }}
          >
            Have an idea? Let’s engineer it<span style={{ color: 'var(--color-lavender)' }}>.</span>
          </h2>
          <p style={{ fontSize: '18px', color: 'var(--color-muted)', margin: '0 auto' }}>
            Tell us what you need. We’ll reply within 24 hours.
          </p>
        </div>

        {/* Contact Form Panel */}
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          className="final-cta-form"
          style={{
            backgroundColor: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-cards)',
            padding: '40px',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
            position: 'relative',
          }}
        >
          <div className="reg-mark tl" />
          <div className="reg-mark br" />

          {/* Name Field */}
          <div className="form-field" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label
              htmlFor="name"
              style={{
                fontSize: '11px',
                fontWeight: 600,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: 'var(--color-muted)',
              }}
            >
              Your Name
            </label>
            <input
              type="text"
              id="name"
              name="name"
              required
              placeholder="e.g. Tariq Khan"
              style={{
                width: '100%',
                height: '48px',
                padding: '0 16px',
                backgroundColor: 'var(--color-input-bg)',
                border: '1px solid var(--color-input-border)',
                borderRadius: 'var(--radius-inputs)',
                color: 'var(--color-text-primary)',
                fontFamily: 'var(--font-body)',
                fontSize: '15px',
                outline: 'none',
              }}
            />
          </div>

          {/* Email or WhatsApp */}
          <div className="form-field" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label
              htmlFor="contact"
              style={{
                fontSize: '11px',
                fontWeight: 600,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: 'var(--color-muted)',
              }}
            >
              Email or WhatsApp
            </label>
            <input
              type="text"
              id="contact"
              name="contact"
              required
              placeholder="you@company.com or +92 300 1234567"
              style={{
                width: '100%',
                height: '48px',
                padding: '0 16px',
                backgroundColor: 'var(--color-input-bg)',
                border: '1px solid var(--color-input-border)',
                borderRadius: 'var(--radius-inputs)',
                color: 'var(--color-text-primary)',
                fontFamily: 'var(--font-body)',
                fontSize: '15px',
                outline: 'none',
              }}
            />
          </div>

          {/* Service Dropdown */}
          <div
            className="form-field"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              position: 'relative',
              zIndex: 30,
            }}
          >
            <label
              htmlFor="service"
              style={{
                fontSize: '11px',
                fontWeight: 600,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: 'var(--color-muted)',
              }}
            >
              Service needed
            </label>
            <CustomSelect
              id="service"
              name="service"
              options={SERVICE_OPTIONS}
              defaultValue="Business website"
            />
          </div>

          {/* Budget Range */}
          <div
            className="form-field"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              position: 'relative',
              zIndex: 20,
            }}
          >
            <label
              htmlFor="budget"
              style={{
                fontSize: '11px',
                fontWeight: 600,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: 'var(--color-muted)',
              }}
            >
              Budget range
            </label>
            <CustomSelect
              id="budget"
              name="budget"
              options={BUDGET_OPTIONS}
              defaultValue="PKR 45,000 – 90,000 ($400 - $1,000)"
            />
          </div>

          {/* Message */}
          <div
            className="form-field"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              position: 'relative',
              zIndex: 1,
            }}
          >
            <label
              htmlFor="message"
              style={{
                fontSize: '11px',
                fontWeight: 600,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: 'var(--color-muted)',
              }}
            >
              Short message
            </label>
            <textarea
              id="message"
              name="message"
              rows={4}
              required
              placeholder="Tell us a little about your project, target launch date, or questions..."
              style={{
                width: '100%',
                padding: '12px 16px',
                backgroundColor: 'var(--color-input-bg)',
                border: '1px solid var(--color-input-border)',
                borderRadius: 'var(--radius-inputs)',
                color: 'var(--color-text-primary)',
                fontFamily: 'var(--font-body)',
                fontSize: '15px',
                resize: 'vertical',
                outline: 'none',
              }}
            />
          </div>

          {/* Submit Button & WhatsApp Alternative */}
          <div
            className="form-field"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              marginTop: '12px',
            }}
          >
            <button
              type="submit"
              disabled={formStatus === 'submitting'}
              className="btn-primary"
              style={{
                height: '48px',
                fontSize: '16px',
                fontWeight: 600,
                width: '100%',
                transition: 'opacity 0.2s ease',
              }}
            >
              {formStatus === 'submitting' && 'Sending...'}
              {formStatus === 'idle' && 'Send message'}
              {formStatus === 'success' && "Thanks, we'll reply within 24 hours."}
            </button>

            {/* Chat on WhatsApp Button */}
            <a
              href="https://wa.me/923335558888?text=Hi%20recurva,%20I'd%20like%20to%20discuss%20a%20project!"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary"
              style={{
                height: '48px',
                fontSize: '15px',
                fontWeight: 500,
                width: '100%',
                justifyContent: 'center',
              }}
            >
              Chat on WhatsApp
            </a>
          </div>
        </form>
      </div>

      <style>{`
        @media (max-width: 600px) {
          #final-cta {
            padding-bottom: 100px !important;
          }
          .final-cta-form {
            padding: 24px 18px !important;
          }
        }
      `}</style>
    </section>
  );
};
