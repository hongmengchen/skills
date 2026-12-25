import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react';

export const SPRING_SNAPPY = { type: 'spring', stiffness: 460, damping: 36, mass: 0.9 } as const;
export const SPRING_SOFT = { type: 'spring', stiffness: 360, damping: 32, mass: 1 } as const;
export const EASE_OUT_STRONG = [0.22, 1, 0.36, 1] as const;
export const EASE_IN = [0.42, 0, 1, 1] as const;
export const EASE_STANDARD = [0.4, 0, 0.2, 1] as const;

/**
 * Tip 035 (Slide): rolls only when the number actually changes, sliding up
 * for increases and down for decreases while keeping layout width steady.
 */
export function SlideNumber({ value, className }: { value: number; className?: string }) {
  const prevRef = useRef(value);
  const [state, setState] = useState({ current: value, prev: value, dir: 0, tick: 0 });

  useEffect(() => {
    if (value === prevRef.current) return;
    const prev = prevRef.current;
    prevRef.current = value;
    setState(s => ({ current: value, prev, dir: value > prev ? 1 : -1, tick: s.tick + 1 }));
  }, [value]);

  return (
    <span className={className ? `slide-num ${className}` : 'slide-num'}>
      <span className="sr-only">{state.current}</span>
      <span className="slide-num-viewport" aria-hidden="true">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={state.tick}
            className="slide-num-digit"
            initial={{ y: state.dir >= 0 ? '70%' : '-70%', opacity: 0, filter: 'blur(2px)' }}
            animate={{ y: '0%', opacity: 1, filter: 'blur(0px)' }}
            exit={{ y: state.dir >= 0 ? '-70%' : '70%', opacity: 0, filter: 'blur(2px)' }}
            transition={{ duration: 0.36, ease: EASE_STANDARD }}
          >
            {state.current}
          </motion.span>
        </AnimatePresence>
      </span>
    </span>
  );
}

/**
 * Tip 035 (Blur morph): fades a newly loaded figure in cleanly without popping.
 */
export function RevealCount({ text, className }: { text: string; className?: string }) {
  return (
    <motion.span
      key={text}
      className={className}
      initial={{ opacity: 0, scale: 1.06, filter: 'blur(4px)' }}
      animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
      transition={{ duration: 0.38, ease: EASE_OUT_STRONG }}
    >
      {text}
    </motion.span>
  );
}

/**
 * Tip 027 (2a) & Popover origin: custom category menu growing from its trigger
 * corner with subtle squash/overshoot, full keyboard & outside-click support.
 */
export function CategoryDropdown({
  value,
  options,
  onChange,
}: {
  value: string;
  options: readonly (readonly [string, string])[];
  onChange: (next: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const selectedLabel = options.find(([v]) => v === value)?.[1] ?? options[0][1];

  useEffect(() => {
    if (!open) return;
    const idx = Math.max(0, options.findIndex(([v]) => v === value));
    setActiveIndex(idx);
    const onPointerDown = (e: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
        buttonRef.current?.focus();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex(i => (i + 1) % options.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex(i => (i - 1 + options.length) % options.length);
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const picked = options[activeIndex];
        if (picked) {
          onChange(picked[0]);
          setOpen(false);
          buttonRef.current?.focus();
        }
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, options, value, activeIndex, onChange]);

  return (
    <div ref={wrapRef} className="cat-dropdown">
      <button
        ref={buttonRef}
        type="button"
        className="cat-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`筛选技能分类：${selectedLabel}`}
        onClick={() => setOpen(prev => !prev)}
      >
        <span className="cat-trigger-label">{selectedLabel}</span>
        <motion.svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.2, ease: EASE_OUT_STRONG }}
        >
          <path d="m6 9 6 6 6-6" />
        </motion.svg>
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            aria-label="技能分类"
            className="cat-menu"
            style={{ transformOrigin: 'top right' }}
            initial={{ opacity: 0, y: -6, scaleX: 0.96, scaleY: 0.86 }}
            animate={{ opacity: 1, y: 0, scaleX: 1, scaleY: 1 }}
            exit={{ opacity: 0, y: -4, scaleX: 0.98, scaleY: 0.92, transition: { duration: 0.14, ease: EASE_IN } }}
            transition={{ duration: 0.28, ease: [0.2, 1.38, 0.35, 1] }}
          >
            {options.map(([optVal, optLabel], idx) => {
              const selected = optVal === value;
              const active = idx === activeIndex;
              return (
                <li key={optVal} role="presentation">
                  <button
                    type="button"
                    role="option"
                    aria-selected={selected}
                    data-active={active || undefined}
                    className="cat-option"
                    onPointerEnter={() => setActiveIndex(idx)}
                    onClick={() => {
                      onChange(optVal);
                      setOpen(false);
                      buttonRef.current?.focus();
                    }}
                  >
                    <span>{optLabel}</span>
                    {selected && (
                      <motion.svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 0.2, ease: [0.34, 1.56, 0.64, 1] }}
                      >
                        <path d="m4 12 5 5L20 6" />
                      </motion.svg>
                    )}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * Tip 016: crisp bottom-center toast confirming copy actions without pushing layout.
 */
export function CopyToast({ message }: { message: string | null }) {
  return (
    <div className="toast-host" aria-live="polite" aria-atomic="true">
      <AnimatePresence>
        {message && (
          <motion.div
            key="copy-toast"
            className="copy-toast"
            role="status"
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97, transition: { duration: 0.14, ease: EASE_IN } }}
            transition={{ type: 'spring', stiffness: 580, damping: 32 }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m4 12 5 5L20 6" />
            </svg>
            <span className="copy-toast-text">{message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * GPU-composited reading progress hairline at top edge of detail pages.
 */
export function ReadingProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 320, damping: 36, restDelta: 0.001 });
  return <motion.div className="reading-progress" style={{ scaleX }} aria-hidden="true" />;
}

export type HeadingItem = { id: string; text: string };

/**
 * Tip 008: sticky desktop outline marking the active heading above the 20% viewport line.
 */
export function SkillOutline({ headings }: { headings: HeadingItem[] }) {
  const [activeId, setActiveId] = useState<string>('');

  useEffect(() => {
    if (!headings.length) return;
    setActiveId(headings[0].id);
    let frame = 0;
    const sync = () => {
      frame = 0;
      const line = window.innerHeight * 0.22;
      let current = headings[0].id;
      for (const h of headings) {
        const el = document.getElementById(h.id);
        if (el && el.getBoundingClientRect().top <= line) {
          current = h.id;
        }
      }
      setActiveId(prev => (prev === current ? prev : current));
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(sync);
    };
    sync();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [headings]);

  if (headings.length < 2) return null;

  return (
    <aside className="outline-rail" aria-label="本页目录">
      <div className="outline-inner">
        <p className="outline-title">本页目录</p>
        <nav className="outline-list">
          {headings.map(item => {
            const current = activeId === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                aria-current={current ? 'location' : undefined}
                onClick={e => {
                  e.preventDefault();
                  const el = document.getElementById(item.id);
                  if (!el) return;
                  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                  el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
                  setActiveId(item.id);
                }}
              >
                {current && (
                  <motion.span
                    layoutId="outline-active-bar"
                    className="outline-bar"
                    transition={SPRING_SNAPPY}
                    aria-hidden="true"
                  />
                )}
                <span>{item.text}</span>
              </a>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
