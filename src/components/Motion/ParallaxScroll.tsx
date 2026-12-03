import React, { useEffect, useRef, useState } from 'react';

interface ParallaxBannerProps {
  badge: string;
  title: string;
  subtitle: string;
  imageUrl?: string;
  action?: React.ReactNode;
}

/**
 * Scroll-linked parallax hero banner where background imagery and foreground
 * editorial typography glide at distinct speeds.
 */
export const ParallaxBanner: React.FC<ParallaxBannerProps> = ({
  badge,
  title,
  subtitle,
  imageUrl,
  action,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [offsetY, setOffsetY] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        // Subtle parallax shift proportional to scroll position
        const clamped = Math.max(-80, Math.min(80, rect.top * -0.18));
        setOffsetY(clamped);
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section ref={containerRef} className="parallax-banner">
      {imageUrl && (
        <div
          className="parallax-banner__bg"
          style={{
            backgroundImage: `url(${imageUrl})`,
            transform: `translate3d(0, ${offsetY}px, 0) scale(1.12)`,
          }}
        />
      )}
      <div className="parallax-banner__scrim" />
      <div
        className="parallax-banner__content"
        style={{ transform: `translate3d(0, ${offsetY * -0.25}px, 0)` }}
      >
        <span className="editorial-pill">{badge}</span>
        <div className="parallax-banner__row">
          <div>
            <h1 className="parallax-banner__title">{title}</h1>
            <p className="parallax-banner__subtitle">{subtitle}</p>
          </div>
          {action && <div className="parallax-banner__action">{action}</div>}
        </div>
      </div>
    </section>
  );
};

interface GlideRevealProps {
  children: React.ReactNode;
  delayMs?: number;
  className?: string;
}

/**
 * Smoothly glides sections, cards, and rows into view as the user scrolls down.
 */
export const GlideReveal: React.FC<GlideRevealProps> = ({
  children,
  delayMs = 0,
  className = '',
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`glide-reveal ${visible ? 'glide-reveal--visible' : ''} ${className}`}
      style={{ transitionDelay: `${delayMs}ms` }}
    >
      {children}
    </div>
  );
};
