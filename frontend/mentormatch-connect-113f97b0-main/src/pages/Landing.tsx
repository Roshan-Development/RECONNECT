import { Link } from 'react-router-dom';
import { Users, Calendar, Star, Shield, ArrowRight, Target, TrendingUp, CheckCircle, Clock, MessageCircle, PlayCircle, Zap, Sparkles, GraduationCap, Briefcase } from 'lucide-react';
import { HowItWorksTutorial } from '@/components/HowItWorksTutorial';
import { useState, useEffect, useRef, useCallback, ReactNode, useMemo } from 'react';
import { API_BASE_URL } from '@/lib/api';


interface Theme {
  bg: string;
  text: string;
  textMuted: string;
  textSubtle: string;
  border: string;
  cardBg: string;
  accent: string;
  isDark: boolean;
}

const darkTheme: Theme = {
  bg: '#000000',
  text: '#ffffff',
  textMuted: 'rgba(255, 255, 255, 0.7)',
  textSubtle: 'rgba(255, 255, 255, 0.4)',
  border: 'rgba(255, 255, 255, 0.1)',
  cardBg: 'rgba(255, 255, 255, 0.03)',
  accent: '#ffffff',
  isDark: true,
};

const lightTheme: Theme = {
  bg: '#ffffff',
  text: '#000000',
  textMuted: 'rgba(0, 0, 0, 0.7)',
  textSubtle: 'rgba(0, 0, 0, 0.4)',
  border: 'rgba(0, 0, 0, 0.1)',
  cardBg: 'rgba(0, 0, 0, 0.03)',
  accent: '#000000',
  isDark: false,
};

// Section themes: dark → light → dark → light → dark → light → dark
const sectionThemes: Theme[] = [
  darkTheme,  // Hero
  lightTheme, // Stats
  darkTheme,  // Mission
  lightTheme, // Features
  darkTheme,  // Process
  lightTheme, // Join
  darkTheme,  // CTA
];

function interpolateTheme(progress: number): Theme {
  const totalSections = sectionThemes.length;
  const sectionProgress = progress * (totalSections - 1);
  const currentIndex = Math.floor(sectionProgress);
  const nextIndex = Math.min(currentIndex + 1, totalSections - 1);
  const localProgress = sectionProgress - currentIndex;

  const current = sectionThemes[currentIndex];
  const next = sectionThemes[nextIndex];

  // Sharp transition at 50% through each section
  const threshold = 0.5;
  if (localProgress < threshold) {
    return current;
  }
  return next;
}

function getThemeForSection(index: number): Theme {
  return sectionThemes[Math.min(index, sectionThemes.length - 1)];
}

// ============================================
// HORIZONTAL SCROLL HOOK
// ============================================

function useHorizontalParallax() {
  const [scrollX, setScrollX] = useState(0);
  const [progress, setProgress] = useState(0);
  const [velocity, setVelocity] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const targetScroll = useRef(0);
  const currentScroll = useRef(0);
  const lastScroll = useRef(0);
  const rafId = useRef<number>();
  const maxScrollRef = useRef(0);

  useEffect(() => {
    const container = containerRef.current;
    const content = contentRef.current;
    if (!container || !content) return;

    const updateMaxScroll = () => {
      maxScrollRef.current = content.scrollWidth - window.innerWidth;
    };
    updateMaxScroll();
    window.addEventListener('resize', updateMaxScroll);

    const animate = () => {
      const diff = targetScroll.current - currentScroll.current;
      currentScroll.current += diff * 0.06; // Smoother easing
      currentScroll.current = Math.max(0, Math.min(maxScrollRef.current, currentScroll.current));

      const vel = currentScroll.current - lastScroll.current;
      lastScroll.current = currentScroll.current;

      setScrollX(currentScroll.current);
      setProgress(maxScrollRef.current > 0 ? currentScroll.current / maxScrollRef.current : 0);
      setVelocity(vel);

      rafId.current = requestAnimationFrame(animate);
    };

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY * 1.5;
      targetScroll.current = Math.max(0, Math.min(maxScrollRef.current, targetScroll.current + delta));
    };

    let touchStartY = 0;
    const handleTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0].clientY;
    };

    const handleTouchMove = (e: TouchEvent) => {
      e.preventDefault();
      const deltaY = touchStartY - e.touches[0].clientY;
      targetScroll.current = Math.max(0, Math.min(maxScrollRef.current, targetScroll.current + deltaY * 2.5));
      touchStartY = e.touches[0].clientY;
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const step = window.innerWidth;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        targetScroll.current = Math.min(maxScrollRef.current, targetScroll.current + step);
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        targetScroll.current = Math.max(0, targetScroll.current - step);
      }
    };

    container.addEventListener('wheel', handleWheel, { passive: false });
    container.addEventListener('touchstart', handleTouchStart, { passive: true });
    container.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('keydown', handleKeyDown);

    rafId.current = requestAnimationFrame(animate);

    return () => {
      container.removeEventListener('wheel', handleWheel);
      container.removeEventListener('touchstart', handleTouchStart);
      container.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', updateMaxScroll);
      if (rafId.current) cancelAnimationFrame(rafId.current);
    };
  }, []);

  const scrollTo = useCallback((sectionIndex: number) => {
    targetScroll.current = sectionIndex * window.innerWidth;
  }, []);

  return { scrollX, progress, velocity, containerRef, contentRef, scrollTo };
}

// ============================================
// MOUSE POSITION HOOK
// ============================================

function useMousePosition(smoothing = 0.08) {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const target = useRef({ x: 0, y: 0 });
  const current = useRef({ x: 0, y: 0 });
  const rafId = useRef<number>();

  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      target.current = {
        x: (e.clientX / window.innerWidth - 0.5) * 2,
        y: (e.clientY / window.innerHeight - 0.5) * 2,
      };
    };

    const animate = () => {
      current.current.x += (target.current.x - current.current.x) * smoothing;
      current.current.y += (target.current.y - current.current.y) * smoothing;
      setPosition({ x: current.current.x, y: current.current.y });
      rafId.current = requestAnimationFrame(animate);
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    rafId.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      if (rafId.current) cancelAnimationFrame(rafId.current);
    };
  }, [smoothing]);

  return position;
}

// ============================================
// PARALLAX GEOMETRIC SHAPES
// ============================================

interface ParallaxShapesProps {
  scrollX: number;
  progress: number;
  theme: Theme;
}

function ParallaxShapes({ scrollX, progress, theme }: ParallaxShapesProps) {
  const mouse = useMousePosition(0.03);

  const shapes = useMemo(() => [
    // Large circles
    { type: 'circle', x: 5, y: 15, size: 400, speed: 0.02, opacity: 0.03 },
    { type: 'circle', x: 85, y: 70, size: 300, speed: 0.03, opacity: 0.04 },
    { type: 'circle', x: 45, y: 80, size: 500, speed: 0.015, opacity: 0.02 },
    { type: 'circle', x: 120, y: 25, size: 350, speed: 0.025, opacity: 0.03 },
    { type: 'circle', x: 180, y: 60, size: 450, speed: 0.02, opacity: 0.025 },
    { type: 'circle', x: 250, y: 20, size: 280, speed: 0.035, opacity: 0.04 },
    { type: 'circle', x: 320, y: 75, size: 380, speed: 0.018, opacity: 0.03 },
    { type: 'circle', x: 400, y: 40, size: 320, speed: 0.028, opacity: 0.035 },
    { type: 'circle', x: 480, y: 85, size: 420, speed: 0.022, opacity: 0.025 },
    { type: 'circle', x: 550, y: 30, size: 360, speed: 0.032, opacity: 0.04 },
    // Lines
    { type: 'line', x: 15, y: 50, length: 200, angle: -15, speed: 0.04, opacity: 0.06 },
    { type: 'line', x: 70, y: 30, length: 150, angle: 10, speed: 0.05, opacity: 0.05 },
    { type: 'line', x: 140, y: 70, length: 180, angle: -8, speed: 0.035, opacity: 0.04 },
    { type: 'line', x: 210, y: 45, length: 160, angle: 12, speed: 0.045, opacity: 0.05 },
    { type: 'line', x: 290, y: 25, length: 190, angle: -5, speed: 0.038, opacity: 0.06 },
    { type: 'line', x: 370, y: 65, length: 140, angle: 8, speed: 0.052, opacity: 0.04 },
    { type: 'line', x: 450, y: 35, length: 170, angle: -12, speed: 0.042, opacity: 0.05 },
    { type: 'line', x: 530, y: 55, length: 200, angle: 6, speed: 0.048, opacity: 0.06 },
    // Dots
    ...Array.from({ length: 50 }, (_, i) => ({
      type: 'dot',
      x: (i * 12) % 600,
      y: Math.sin(i * 0.8) * 30 + 50,
      size: Math.random() * 4 + 2,
      speed: 0.06 + Math.random() * 0.04,
      opacity: 0.1 + Math.random() * 0.15,
    })),
  ], []);

  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
      {shapes.map((shape, i) => {
        const parallaxX = scrollX * shape.speed + mouse.x * (20 + i * 2);
        const parallaxY = mouse.y * (15 + i * 1.5);

        if (shape.type === 'circle') {
          return (
            <div
              key={i}
              className="absolute rounded-full"
              style={{
                left: `${shape.x}%`,
                top: `${shape.y}%`,
                width: shape.size,
                height: shape.size,
                border: `1px solid ${theme.isDark ? `rgba(255,255,255,${shape.opacity})` : `rgba(0,0,0,${shape.opacity})`}`,
                transform: `translate(-50%, -50%) translate3d(${-parallaxX}px, ${parallaxY}px, 0)`,
                transition: 'border-color 0.5s ease-out',
              }}
            />
          );
        }

        if (shape.type === 'line') {
          return (
            <div
              key={i}
              className="absolute"
              style={{
                left: `${shape.x}%`,
                top: `${shape.y}%`,
                width: shape.length,
                height: 1,
                background: theme.isDark ? `rgba(255,255,255,${shape.opacity})` : `rgba(0,0,0,${shape.opacity})`,
                transform: `rotate(${shape.angle}deg) translate3d(${-parallaxX}px, ${parallaxY}px, 0)`,
                transition: 'background-color 0.5s ease-out',
              }}
            />
          );
        }

        if (shape.type === 'dot') {
          return (
            <div
              key={i}
              className="absolute rounded-full"
              style={{
                left: `${shape.x}%`,
                top: `${shape.y}%`,
                width: shape.size,
                height: shape.size,
                background: theme.isDark ? `rgba(255,255,255,${shape.opacity})` : `rgba(0,0,0,${shape.opacity})`,
                transform: `translate3d(${-parallaxX}px, ${parallaxY}px, 0)`,
                transition: 'background-color 0.5s ease-out',
              }}
            />
          );
        }

        return null;
      })}
    </div>
  );
}

// ============================================
// THEME TRANSITION OVERLAY
// ============================================

interface ThemeBackgroundProps {
  progress: number;
  scrollX: number;
}

function ThemeBackground({ progress, scrollX }: ThemeBackgroundProps) {
  const theme = interpolateTheme(progress);

  return (
    <>
      {/* Main background */}
      <div
        className="fixed inset-0 z-0 transition-colors duration-500 ease-out"
        style={{ backgroundColor: theme.bg }}
      />

      {/* Parallax shapes */}
      <ParallaxShapes scrollX={scrollX} progress={progress} theme={theme} />

      {/* Subtle noise */}
      <div
        className="fixed inset-0 z-[1] pointer-events-none transition-opacity duration-500"
        style={{
          opacity: theme.isDark ? 0.03 : 0.02,
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        }}
      />
    </>
  );
}

// ============================================
// PROGRESS INDICATOR
// ============================================

interface ProgressIndicatorProps {
  sections: string[];
  currentSection: number;
  onNavigate: (index: number) => void;
  theme: Theme;
}

function ProgressIndicator({ sections, currentSection, onNavigate, theme }: ProgressIndicatorProps) {
  return (
    <div className="fixed right-8 top-1/2 -translate-y-1/2 z-50 flex flex-col items-end gap-4">
      {sections.map((section, i) => (
        <button
          key={i}
          onClick={() => onNavigate(i)}
          className="group flex items-center gap-3 py-0.5"
        >
          <span
            className="text-[10px] font-medium tracking-widest uppercase transition-all duration-500"
            style={{
              color: i === currentSection ? theme.text : 'transparent',
              opacity: i === currentSection ? 0.6 : 0,
              transform: i === currentSection ? 'translateX(0)' : 'translateX(8px)',
            }}
          >
            {section}
          </span>
          <div
            className="rounded-full transition-all duration-500"
            style={{
              width: i === currentSection ? 8 : 4,
              height: i === currentSection ? 8 : 4,
              backgroundColor: i === currentSection ? theme.text : theme.textSubtle,
            }}
          />
        </button>
      ))}
    </div>
  );
}

// ============================================
// GLASS CARD
// ============================================

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  theme: Theme;
}

function GlassCard({ children, className = '', theme }: GlassCardProps) {
  const [hovered, setHovered] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0.5, y: 0.5 });
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    setMousePos({
      x: (e.clientX - rect.left) / rect.width,
      y: (e.clientY - rect.top) / rect.height,
    });
  }, []);

  const rotateX = hovered ? (0.5 - mousePos.y) * 8 : 0;
  const rotateY = hovered ? (mousePos.x - 0.5) * 8 : 0;

  return (
    <div
      ref={cardRef}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onMouseMove={handleMouseMove}
      className={`relative group ${className}`}
      style={{
        transform: `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(${hovered ? 1.02 : 1})`,
        transition: 'transform 0.5s cubic-bezier(0.23, 1, 0.32, 1)',
        transformStyle: 'preserve-3d',
      }}
    >
      <div
        className="absolute inset-0 rounded-2xl transition-all duration-500"
        style={{
          background: theme.cardBg,
          border: `1px solid ${theme.border}`,
        }}
      />
      <div
        className="absolute inset-0 rounded-2xl pointer-events-none transition-opacity duration-300"
        style={{
          background: `radial-gradient(circle at ${mousePos.x * 100}% ${mousePos.y * 100}%, ${theme.isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)'}, transparent 50%)`,
          opacity: hovered ? 1 : 0,
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

// ============================================
// ANIMATED NUMBER
// ============================================

function AnimatedNumber({ value, suffix = '', isVisible }: { value: number; suffix?: string; isVisible: boolean }) {
  const [display, setDisplay] = useState(0);
  const animationRef = useRef<number>();
  const startTime = useRef<number | null>(null);

  useEffect(() => {
    if (!isVisible) {
      setDisplay(0);
      startTime.current = null;
      return;
    }

    const duration = 2000;
    const animate = (timestamp: number) => {
      if (!startTime.current) startTime.current = timestamp;
      const elapsed = timestamp - startTime.current;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);

      // Check if value is a float
      if (value % 1 !== 0) {
        setDisplay(Number((value * eased).toFixed(1)));
      } else {
        setDisplay(Math.round(value * eased));
      }

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      }
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [value, isVisible]);

  return <span>{display.toLocaleString()}{suffix}</span>;
}

// ============================================
// SCROLL INDICATOR
// ============================================

function ScrollIndicator({ visible, theme }: { visible: boolean; theme: Theme }) {
  return (
    <div
      className="fixed bottom-12 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center gap-4 transition-all duration-700"
      style={{ opacity: visible ? 0.5 : 0, pointerEvents: visible ? 'auto' : 'none' }}
    >
      <span
        className="text-[10px] tracking-[0.5em] uppercase transition-colors duration-500"
        style={{ color: theme.textSubtle }}
      >
        Scroll
      </span>
      <div
        className="w-px h-12 relative overflow-hidden"
        style={{ backgroundColor: theme.border }}
      >
        <div
          className="absolute top-0 left-0 w-full h-4 transition-colors duration-500"
          style={{
            backgroundColor: theme.text,
            animation: 'scrollLine 1.5s ease-in-out infinite',
          }}
        />
      </div>
    </div>
  );
}

// ============================================
// SECTION COMPONENTS
// ============================================

interface SectionProps {
  scrollX: number;
  sectionStart: number;
  isActive: boolean;
  theme: Theme;
}

// Hero Section
function HeroSection({ scrollX, sectionStart, isActive, theme, onShowTutorial }: SectionProps & { onShowTutorial: () => void }) {
  const mouse = useMousePosition(0.06);
  const offset = scrollX - sectionStart;
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setLoaded(true), 100);
    return () => clearTimeout(timer);
  }, []);

  return (
    <section className="w-screen h-screen flex-shrink-0 flex items-center justify-center relative px-4 md:px-16 lg:px-24">
      <div className="max-w-5xl w-full relative">
        {/* Badge */}
        <div
          style={{
            opacity: loaded ? 1 : 0,
            transform: loaded ? `translate3d(${-offset * 0.2}px, 0, 0)` : 'translate3d(-40px, 0, 0)',
            transition: 'all 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.1s',
          }}
        >
          <div
            className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full mb-10 transition-colors duration-500"
            style={{ border: `1px solid ${theme.border}`, backgroundColor: theme.cardBg }}
          >
            <div className="relative">
              <div className="w-2 h-2 rounded-full bg-emerald-500" />
              <div className="absolute inset-0 w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            </div>
            <span
              className="text-xs tracking-[0.2em] uppercase transition-colors duration-500"
              style={{ color: theme.textSubtle }}
            >
              Platform Live
            </span>
          </div>
        </div>

        {/* Headline */}
        <h1 className="mb-10">
          <div
            style={{
              opacity: loaded ? 1 : 0,
              transform: loaded ? `translate3d(${-offset * 0.15 + mouse.x * 20}px, ${mouse.y * 10}px, 0)` : 'translate3d(-80px, 0, 0)',
              transition: 'opacity 1s cubic-bezier(0.16, 1, 0.3, 1) 0.2s, transform 0.1s ease-out',
            }}
          >
            <span
              className="block text-4xl sm:text-6xl md:text-7xl lg:text-8xl xl:text-9xl font-extralight tracking-tight leading-[0.95] transition-colors duration-500"
              style={{ color: theme.textMuted }}
            >
              Find Your
            </span>
          </div>
          <div
            style={{
              opacity: loaded ? 1 : 0,
              transform: loaded ? `translate3d(${-offset * 0.12 + mouse.x * 15}px, ${mouse.y * 8}px, 0)` : 'translate3d(-100px, 0, 0)',
              transition: 'opacity 1s cubic-bezier(0.16, 1, 0.3, 1) 0.35s, transform 0.1s ease-out',
            }}
          >
            <span
              className="block text-4xl sm:text-6xl md:text-7xl lg:text-8xl xl:text-9xl font-bold tracking-tight leading-[0.95] transition-colors duration-500"
              style={{ color: theme.text }}
            >
              Perfect Mentor
            </span>
          </div>
        </h1>

        {/* Subtitle */}
        <p
          className="text-lg md:text-xl lg:text-2xl font-light max-w-2xl mb-12 leading-relaxed transition-colors duration-500"
          style={{
            color: theme.textSubtle,
            opacity: loaded ? 1 : 0,
            transform: loaded ? `translate3d(${-offset * 0.08}px, 0, 0)` : 'translate3d(-60px, 0, 0)',
            transition: 'color 0.5s, opacity 1s cubic-bezier(0.16, 1, 0.3, 1) 0.5s, transform 1s cubic-bezier(0.16, 1, 0.3, 1) 0.5s',
          }}
        >
          Connect with industry experts for personalized guidance.
          Transform your career through one-on-one mentorship.
        </p>

        {/* CTAs */}
        <div
          className="flex flex-col sm:flex-row gap-4"
          style={{
            opacity: loaded ? 1 : 0,
            transform: loaded ? `translate3d(${-offset * 0.06}px, 0, 0)` : 'translate3d(-50px, 0, 0)',
            transition: 'all 1s cubic-bezier(0.16, 1, 0.3, 1) 0.65s',
          }}
        >
          <Link to="/signup/mentee">
            <button
              className="group h-14 px-8 font-medium text-sm tracking-wide flex items-center gap-3 transition-all duration-300"
              style={{
                backgroundColor: theme.text,
                color: theme.bg,
              }}
            >
              <GraduationCap className="w-4 h-4" />
              Find a Mentor
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </Link>
          <Link to="/signup/mentor">
            <button
              className="h-14 px-8 font-medium text-sm tracking-wide flex items-center gap-3 transition-all duration-300"
              style={{
                border: `1px solid ${theme.border}`,
                color: theme.textMuted,
                backgroundColor: 'transparent',
              }}
            >
              <Briefcase className="w-4 h-4" />
              Become a Mentor
            </button>
          </Link>
          <button
            onClick={onShowTutorial}
            className="h-14 px-6 font-medium text-sm tracking-wide flex items-center gap-3 transition-all duration-300"
            style={{ color: theme.textSubtle }}
          >
            <PlayCircle className="w-4 h-4" />
            Watch Demo
          </button>
        </div>
      </div>
    </section>
  );
}

// Stats Section
function StatsSection({ scrollX, sectionStart, isActive, theme }: SectionProps) {
  const mouse = useMousePosition(0.05);
  const offset = scrollX - sectionStart;

  const [stats, setStats] = useState([
    { value: 5, suffix: '+', label: 'Expert Mentors', icon: Users },
    { value: 4.3, suffix: '+', label: 'Average Rating', icon: Star },
    { value: 5, suffix: '+', label: 'Sessions', icon: Calendar },
  ]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // In a real app, you might want to use a proper API client or React Query
        // For now, simple fetch is fine for this landing page
        const response = await fetch(`${API_BASE_URL}/public/stats`);
        if (response.ok) {
          const data = await response.json();
          setStats([
            { value: Math.max(data.activeMentors || 0, 5), suffix: '+', label: 'Expert Mentors', icon: Users },
            { value: 4.3, suffix: '+', label: 'Average Rating', icon: Star }, // Hardcoded to 4.3+ as per request
            { value: Math.max(data.totalSessions || 0, 5), suffix: '+', label: 'Sessions', icon: Calendar },
          ]);
        }
      } catch (error) {
        console.error('Failed to fetch stats:', error);
        // Fallback to some defaults if fetch fails, or keep initial 0s
        setStats([
          { value: 5, suffix: '+', label: 'Expert Mentors', icon: Users },
          { value: 4.3, suffix: '+', label: 'Average Rating', icon: Star },
          { value: 5, suffix: '+', label: 'Sessions', icon: Calendar },
        ]);
      }
    };

    fetchStats();
  }, []);

  return (
    <section className="w-screen h-screen flex-shrink-0 flex items-center justify-center relative px-4 md:px-16 lg:px-24">
      <div className="max-w-6xl w-full">
        <div
          className="mb-16"
          style={{
            transform: `translate3d(${-offset * 0.15 + mouse.x * 15}px, ${mouse.y * 10}px, 0)`,
          }}
        >
          <span
            className="text-[10px] tracking-[0.4em] uppercase block mb-4 transition-colors duration-500"
            style={{ color: theme.textSubtle }}
          >
            Platform Statistics
          </span>
          <h2
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extralight tracking-tight transition-colors duration-500"
            style={{ color: theme.text }}
          >
            Trusted Worldwide
          </h2>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {stats.map((stat, i) => (
            <GlassCard key={i} className="rounded-2xl" theme={theme}>
              <div
                className="p-6 md:p-8"
                style={{
                  transform: `translate3d(${-offset * (0.06 + i * 0.01)}px, 0, 0)`,
                  opacity: isActive ? 1 : 0,
                  transition: `opacity 0.6s ease-out ${i * 0.1}s`,
                }}
              >
                <stat.icon
                  className="w-5 h-5 mb-6 transition-colors duration-500"
                  style={{ color: theme.textSubtle }}
                />
                <div
                  className="text-3xl sm:text-4xl md:text-5xl font-light mb-2 transition-colors duration-500"
                  style={{ color: theme.text }}
                >
                  <AnimatedNumber value={stat.value} suffix={stat.suffix} isVisible={isActive} />
                </div>
                <div
                  className="text-xs tracking-wide transition-colors duration-500"
                  style={{ color: theme.textSubtle }}
                >
                  {stat.label}
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    </section>
  );
}

// Mission Section
function MissionSection({ scrollX, sectionStart, isActive, theme }: SectionProps) {
  const mouse = useMousePosition(0.05);
  const offset = scrollX - sectionStart;

  const goals = [
    { icon: Target, title: 'Bridge Gaps', desc: 'Connect with industry veterans' },
    { icon: TrendingUp, title: 'Track Growth', desc: 'Measure your progress' },
    { icon: Users, title: 'Accessible', desc: 'For every budget' },
    { icon: Sparkles, title: 'Excellence', desc: 'Continuous improvement' },
  ];

  return (
    <section className="w-screen h-screen flex-shrink-0 flex items-center justify-center relative px-4 md:px-16 lg:px-24">
      <div className="max-w-6xl w-full">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          <div
            style={{
              transform: `translate3d(${-offset * 0.12 + mouse.x * 20}px, ${mouse.y * 12}px, 0)`,
            }}
          >
            <span
              className="text-[10px] tracking-[0.4em] uppercase block mb-4 transition-colors duration-500"
              style={{ color: theme.textSubtle }}
            >
              Our Mission
            </span>
            <h2
              className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extralight tracking-tight mb-6 leading-[1] transition-colors duration-500"
              style={{ color: theme.text }}
            >
              Empowering<br />
              <span className="font-bold">Ambitious Minds</span>
            </h2>
            <p
              className="text-base md:text-lg font-light leading-relaxed max-w-md transition-colors duration-500"
              style={{ color: theme.textSubtle }}
            >
              We believe everyone deserves access to quality mentorship. Our platform connects aspiring professionals with experienced guides.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 md:gap-4">
            {goals.map((goal, i) => (
              <GlassCard key={i} className="rounded-xl" theme={theme}>
                <div
                  className="p-5 md:p-6"
                  style={{
                    transform: `translate3d(${-offset * (0.08 + i * 0.01)}px, 0, 0)`,
                    opacity: isActive ? 1 : 0,
                    transition: `opacity 0.6s ease-out ${0.1 + i * 0.08}s`,
                  }}
                >
                  <goal.icon
                    className="w-5 h-5 mb-4 transition-colors duration-500"
                    style={{ color: theme.textSubtle }}
                  />
                  <h4
                    className="text-sm font-medium mb-1 transition-colors duration-500"
                    style={{ color: theme.text }}
                  >
                    {goal.title}
                  </h4>
                  <p
                    className="text-xs leading-relaxed transition-colors duration-500"
                    style={{ color: theme.textSubtle }}
                  >
                    {goal.desc}
                  </p>
                </div>
              </GlassCard>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// Features Section
function FeaturesSection({ scrollX, sectionStart, isActive, theme }: SectionProps) {
  const mouse = useMousePosition(0.04);
  const offset = scrollX - sectionStart;

  const features = [
    { icon: CheckCircle, title: 'Verified Profiles', desc: 'Every mentor is vetted' },
    { icon: Shield, title: 'Secure Payments', desc: 'Protected transactions' },
    { icon: Star, title: 'Quality Assurance', desc: 'Two-way ratings' },
    { icon: Clock, title: 'Flexible Scheduling', desc: 'Book anytime' },
    { icon: MessageCircle, title: 'Direct Messaging', desc: 'Stay connected' },
    { icon: Zap, title: 'Smart Matching', desc: 'AI recommendations' },
  ];

  return (
    <section className="w-screen h-screen flex-shrink-0 flex items-center justify-center relative px-4 md:px-16 lg:px-24">
      <div className="max-w-6xl w-full">
        <div
          className="mb-12 md:mb-16 text-center"
          style={{
            transform: `translate3d(${-offset * 0.15 + mouse.x * 15}px, ${mouse.y * 8}px, 0)`,
          }}
        >
          <span
            className="text-[10px] tracking-[0.4em] uppercase block mb-4 transition-colors duration-500"
            style={{ color: theme.textSubtle }}
          >
            Platform Features
          </span>
          <h2
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extralight tracking-tight transition-colors duration-500"
            style={{ color: theme.text }}
          >
            Why Choose Us
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((f, i) => (
            <GlassCard key={i} className="rounded-xl" theme={theme}>
              <div
                className="p-6"
                style={{
                  transform: `translate3d(${-offset * (0.05 + i * 0.006)}px, 0, 0)`,
                  opacity: isActive ? 1 : 0,
                  transition: `opacity 0.5s ease-out ${i * 0.05}s`,
                }}
              >
                <f.icon
                  className="w-5 h-5 mb-4 transition-colors duration-500"
                  style={{ color: theme.textSubtle }}
                />
                <h4
                  className="text-sm font-medium mb-2 transition-colors duration-500"
                  style={{ color: theme.text }}
                >
                  {f.title}
                </h4>
                <p
                  className="text-xs leading-relaxed transition-colors duration-500"
                  style={{ color: theme.textSubtle }}
                >
                  {f.desc}
                </p>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    </section>
  );
}

// How It Works Section
function HowItWorksSection({ scrollX, sectionStart, isActive, theme }: SectionProps) {
  const mouse = useMousePosition(0.04);
  const offset = scrollX - sectionStart;

  const steps = [
    { num: '01', title: 'Create Profile', desc: 'Sign up and set your goals' },
    { num: '02', title: 'Find Mentor', desc: 'Browse and connect' },
    { num: '03', title: 'Book Session', desc: 'Schedule at your convenience' },
    { num: '04', title: 'Grow', desc: 'Achieve your goals' },
  ];

  return (
    <section className="w-screen h-screen flex-shrink-0 flex items-center justify-center relative px-4 md:px-16 lg:px-24">
      <div className="max-w-6xl w-full">
        <div
          className="mb-12 md:mb-16"
          style={{
            transform: `translate3d(${-offset * 0.15 + mouse.x * 15}px, ${mouse.y * 8}px, 0)`,
          }}
        >
          <span
            className="text-[10px] tracking-[0.4em] uppercase block mb-4 transition-colors duration-500"
            style={{ color: theme.textSubtle }}
          >
            Process
          </span>
          <h2
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extralight tracking-tight transition-colors duration-500"
            style={{ color: theme.text }}
          >
            How It Works
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12">
          {steps.map((step, i) => (
            <div
              key={i}
              style={{
                transform: `translate3d(${-offset * (0.08 + i * 0.015)}px, 0, 0)`,
                opacity: isActive ? 1 : 0,
                transition: `opacity 0.6s ease-out ${i * 0.1}s`,
              }}
            >
              <div
                className="text-6xl md:text-7xl lg:text-8xl font-extralight mb-4 transition-colors duration-500"
                style={{ color: theme.border }}
              >
                {step.num}
              </div>
              <h4
                className="text-base md:text-lg font-medium mb-2 transition-colors duration-500"
                style={{ color: theme.text }}
              >
                {step.title}
              </h4>
              <p
                className="text-sm leading-relaxed transition-colors duration-500"
                style={{ color: theme.textSubtle }}
              >
                {step.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// Choice Section (Mentor/Mentee)
function ChoiceSection({ scrollX, sectionStart, isActive, theme }: SectionProps) {
  const mouse = useMousePosition(0.05);
  const offset = scrollX - sectionStart;

  return (
    <section className="w-screen h-screen flex-shrink-0 flex items-center justify-center relative px-4 md:px-16 lg:px-24">
      <div className="max-w-5xl w-full">
        <div
          className="text-center mb-12 md:mb-16"
          style={{
            transform: `translate3d(${-offset * 0.15 + mouse.x * 15}px, ${mouse.y * 10}px, 0)`,
          }}
        >
          <span
            className="text-[10px] tracking-[0.4em] uppercase block mb-4 transition-colors duration-500"
            style={{ color: theme.textSubtle }}
          >
            Choose Your Path
          </span>
          <h2
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extralight tracking-tight mb-4 transition-colors duration-500"
            style={{ color: theme.text }}
          >
            How Will You <span className="font-bold">Grow?</span>
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Mentee Card */}
          <GlassCard className="rounded-3xl" theme={theme}>
            <div
              className="p-8 md:p-10"
              style={{
                transform: `translate3d(${-offset * 0.1}px, 0, 0)`,
                opacity: isActive ? 1 : 0,
                transition: 'opacity 0.6s ease-out 0.1s',
              }}
            >
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center mb-6 transition-colors duration-500"
                style={{ border: `1px solid ${theme.border}`, backgroundColor: theme.cardBg }}
              >
                <GraduationCap className="w-7 h-7" style={{ color: theme.text }} />
              </div>
              <h3
                className="text-2xl font-bold mb-3 transition-colors duration-500"
                style={{ color: theme.text }}
              >
                Become a Mentee
              </h3>
              <p
                className="text-sm leading-relaxed mb-6 transition-colors duration-500"
                style={{ color: theme.textSubtle }}
              >
                Get personalized guidance from industry experts. Accelerate your career with tailored mentorship.
              </p>
              <ul className="space-y-3 mb-8">
                {['Access to verified experts', 'Flexible scheduling', 'Progress tracking'].map((item, i) => (
                  <li
                    key={i}
                    className="flex items-center gap-3 text-sm transition-colors duration-500"
                    style={{ color: theme.textMuted }}
                  >
                    <CheckCircle className="w-4 h-4" style={{ color: theme.textSubtle }} />
                    {item}
                  </li>
                ))}
              </ul>
              <Link to="/signup/mentee">
                <button
                  className="group w-full h-12 rounded-full font-medium text-sm tracking-wide flex items-center justify-center gap-2 transition-all duration-300"
                  style={{ backgroundColor: theme.text, color: theme.bg }}
                >
                  Start Learning
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </Link>
            </div>
          </GlassCard>

          {/* Mentor Card */}
          <GlassCard className="rounded-3xl" theme={theme}>
            <div
              className="p-8 md:p-10"
              style={{
                transform: `translate3d(${-offset * 0.08}px, 0, 0)`,
                opacity: isActive ? 1 : 0,
                transition: 'opacity 0.6s ease-out 0.2s',
              }}
            >
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center mb-6 transition-colors duration-500"
                style={{ border: `1px solid ${theme.border}`, backgroundColor: theme.cardBg }}
              >
                <Briefcase className="w-7 h-7" style={{ color: theme.text }} />
              </div>
              <h3
                className="text-2xl font-bold mb-3 transition-colors duration-500"
                style={{ color: theme.text }}
              >
                Become a Mentor
              </h3>
              <p
                className="text-sm leading-relaxed mb-6 transition-colors duration-500"
                style={{ color: theme.textSubtle }}
              >
                Share your expertise and make an impact. Help others grow while building your brand.
              </p>
              <ul className="space-y-3 mb-8">
                {['Set your own rates', 'Flexible availability', 'Build reputation'].map((item, i) => (
                  <li
                    key={i}
                    className="flex items-center gap-3 text-sm transition-colors duration-500"
                    style={{ color: theme.textMuted }}
                  >
                    <CheckCircle className="w-4 h-4" style={{ color: theme.textSubtle }} />
                    {item}
                  </li>
                ))}
              </ul>
              <Link to="/signup/mentor">
                <button
                  className="group w-full h-12 rounded-full font-medium text-sm tracking-wide flex items-center justify-center gap-2 transition-all duration-300"
                  style={{ border: `1px solid ${theme.border}`, color: theme.text }}
                >
                  Start Mentoring
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </Link>
            </div>
          </GlassCard>
        </div>
      </div>
    </section>
  );
}

// CTA Section
function CTASection({ scrollX, sectionStart, isActive, theme }: SectionProps) {
  const mouse = useMousePosition(0.06);
  const offset = scrollX - sectionStart;

  return (
    <section className="w-screen h-screen flex-shrink-0 flex items-center justify-center relative px-6 md:px-16 lg:px-24">
      <div
        className="max-w-3xl text-center relative"
        style={{
          transform: `translate3d(${-offset * 0.1 + mouse.x * 20}px, ${mouse.y * 12}px, 0)`,
        }}
      >
        <span
          className="text-[10px] tracking-[0.4em] uppercase block mb-6 transition-colors duration-500"
          style={{ color: theme.textSubtle }}
        >
          Get Started
        </span>
        <h2
          className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-extralight tracking-tight mb-6 leading-[0.95] transition-colors duration-500"
          style={{ color: theme.text }}
        >
          Ready to<br />
          <span className="font-bold">Transform?</span>
        </h2>
        <p
          className="text-base md:text-lg font-light mb-12 max-w-md mx-auto transition-colors duration-500"
          style={{
            color: theme.textSubtle,
            opacity: isActive ? 1 : 0,
            transition: 'color 0.5s, opacity 0.6s ease-out 0.2s',
          }}
        >
          Join thousands of professionals who have elevated their careers.
        </p>

        <div
          className="flex flex-col sm:flex-row gap-4 justify-center"
          style={{
            opacity: isActive ? 1 : 0,
            transition: 'opacity 0.6s ease-out 0.4s',
          }}
        >
          <Link to="/signup/mentee">
            <button
              className="group h-14 px-10 rounded-full font-medium text-sm tracking-wide flex items-center gap-3 transition-all duration-300 mx-auto sm:mx-0"
              style={{ backgroundColor: theme.text, color: theme.bg }}
            >
              <GraduationCap className="w-4 h-4" />
              Become a Mentee
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </Link>
          <Link to="/signup/mentor">
            <button
              className="h-14 px-10 rounded-full font-medium text-sm tracking-wide flex items-center gap-3 transition-all duration-300 mx-auto sm:mx-0"
              style={{ border: `1px solid ${theme.border}`, color: theme.textMuted }}
            >
              <Briefcase className="w-4 h-4" />
              Become a Mentor
            </button>
          </Link>
        </div>
      </div>
    </section>
  );
}

// ============================================
// HOURGLASS COMPONENT
// ============================================

interface HourglassProps {
  progress: number;
  theme: Theme;
}

function Hourglass({ progress, theme }: HourglassProps) {
  return (
    <div
      className="fixed bottom-8 right-8 z-50 transition-all duration-500 hidden md:block"
      style={{
        opacity: 0.8,
        transform: `scale(${0.8 + progress * 0.2})`
      }}
    >
      <svg width="60" height="90" viewBox="0 0 40 60" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <clipPath id="topBulbClip">
            <path d="M2 2C2 12 10 28 20 28C30 28 38 12 38 2H2Z" />
          </clipPath>
          <clipPath id="bottomBulbClip">
            <path d="M2 58C2 48 10 32 20 32C30 32 38 48 38 58H2Z" />
          </clipPath>
        </defs>

        {/* Glass Frame */}
        <path
          d="M2 2C2 12 10 28 20 28C30 28 38 12 38 2M2 58C2 48 10 32 20 32C30 32 38 48 38 58"
          stroke={theme.text}
          strokeWidth="2"
          strokeLinecap="round"
          style={{ transition: 'stroke 0.5s ease-in-out' }}
        />

        {/* Top Sand */}
        <g clipPath="url(#topBulbClip)">
          <rect
            x="0"
            y={2 + (26 * progress)}
            width="40"
            height="28"
            fill={theme.text}
            style={{ transition: 'fill 0.5s ease-in-out' }}
          />
        </g>

        {/* Bottom Sand */}
        <g clipPath="url(#bottomBulbClip)">
          <rect
            x="0"
            y={58 - (26 * progress)}
            width="40"
            height="28"
            fill={theme.text}
            style={{ transition: 'fill 0.5s ease-in-out' }}
          />
        </g>

        {/* Stream */}
        {progress > 0.05 && progress < 0.95 && (
          <line
            x1="20" y1="28"
            x2="20" y2="32"
            stroke={theme.text}
            strokeWidth="2"
            style={{ transition: 'stroke 0.5s ease-in-out' }}
          />
        )}
      </svg>
    </div>
  );
}

// ============================================
// MAIN LANDING COMPONENT
// ============================================

export default function Landing() {
  const [showTutorial, setShowTutorial] = useState(false);
  const { scrollX, progress, velocity, containerRef, contentRef, scrollTo } = useHorizontalParallax();
  const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1920);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('resize', handleResize);
      document.body.style.overflow = '';
    };
  }, []);

  const sections = useMemo(() => [
    'Home', 'Stats', 'Mission', 'Features', 'Process', 'Join', 'Start'
  ], []);

  const currentSection = Math.min(
    Math.floor(scrollX / windowWidth + 0.5),
    sections.length - 1
  );

  const currentTheme = getThemeForSection(currentSection);

  useEffect(() => {
    const header = document.querySelector('header');
    const footer = document.querySelector('footer');
    if (!header) return;

    // Apply smooth transitions
    const transitionStyle = 'background-color 0.5s ease-in-out, border-color 0.5s ease-in-out, color 0.5s ease-in-out';
    header.style.transition = transitionStyle;
    if (footer) footer.style.transition = transitionStyle;

    const links = header.querySelectorAll('a');
    links.forEach(link => {
      link.style.transition = 'color 0.5s ease-in-out';
    });

    if (!currentTheme.isDark) {
      // Light mode: Pure white background, black text
      header.style.backgroundColor = '#ffffff';
      header.style.color = '#000000';
      header.style.borderBottomColor = 'rgba(0,0,0,0.1)';

      // Update CSS variables for Shadcn components inside header
      header.style.setProperty('--foreground', '0 0% 0%');
      header.style.setProperty('--primary', '0 0% 0%');
      header.style.setProperty('--primary-foreground', '0 0% 100%');

      // Target specific elements
      links.forEach(link => {
        // Keep "Get Started" button text white
        if (link.textContent?.includes('Get Started')) {
          link.style.color = '#ffffff';
        } else {
          link.style.color = '#000000';
        }
      });
    } else {
      // Dark mode: Revert to default
      header.style.backgroundColor = '';
      header.style.color = '';
      header.style.borderBottomColor = '';
      header.style.removeProperty('--foreground');
      header.style.removeProperty('--primary');
      header.style.removeProperty('--primary-foreground');

      links.forEach(link => {
        link.style.color = '';
      });
    }

    return () => {
      if (header) {
        header.style.transition = '';
        header.style.backgroundColor = '';
        header.style.color = '';
        header.style.borderBottomColor = '';
        header.style.removeProperty('--foreground');
        header.style.removeProperty('--primary');
        header.style.removeProperty('--primary-foreground');
        const links = header.querySelectorAll('a');
        links.forEach(link => {
          link.style.transition = '';
          link.style.color = '';
        });
      }
      if (footer) {
        footer.style.transition = '';
      }
    };
  }, [currentTheme.isDark]);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 overflow-hidden cursor-default"
    >
      <style>{`
        @keyframes scrollLine {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(400%); }
        }
        
        * {
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }
        
        ::selection {
          background: rgba(128, 128, 128, 0.3);
        }
      `}</style>

      {/* Dynamic theme background */}
      <ThemeBackground progress={progress} scrollX={scrollX} />

      {/* Horizontal scrolling content */}
      <div
        ref={contentRef}
        className="flex h-full relative z-10"
        style={{
          transform: `translate3d(${-scrollX}px, 0, 0)`,
          willChange: 'transform',
        }}
      >
        <HeroSection
          scrollX={scrollX}
          sectionStart={0}
          isActive={currentSection === 0}
          theme={getThemeForSection(0)}
          onShowTutorial={() => setShowTutorial(true)}
        />
        <StatsSection
          scrollX={scrollX}
          sectionStart={windowWidth}
          isActive={currentSection === 1}
          theme={getThemeForSection(1)}
        />
        <MissionSection
          scrollX={scrollX}
          sectionStart={windowWidth * 2}
          isActive={currentSection === 2}
          theme={getThemeForSection(2)}
        />
        <FeaturesSection
          scrollX={scrollX}
          sectionStart={windowWidth * 3}
          isActive={currentSection === 3}
          theme={getThemeForSection(3)}
        />
        <HowItWorksSection
          scrollX={scrollX}
          sectionStart={windowWidth * 4}
          isActive={currentSection === 4}
          theme={getThemeForSection(4)}
        />
        <ChoiceSection
          scrollX={scrollX}
          sectionStart={windowWidth * 5}
          isActive={currentSection === 5}
          theme={getThemeForSection(5)}
        />
        <CTASection
          scrollX={scrollX}
          sectionStart={windowWidth * 6}
          isActive={currentSection === 6}
          theme={getThemeForSection(6)}
        />
      </div>

      {/* Progress indicator */}
      <ProgressIndicator
        sections={sections}
        currentSection={currentSection}
        onNavigate={scrollTo}
        theme={currentTheme}
      />

      {/* Hourglass Indicator */}
      <Hourglass progress={progress} theme={currentTheme} />

      {/* Scroll indicator */}
      <ScrollIndicator visible={currentSection === 0 && scrollX < 50} theme={currentTheme} />

      {/* Section label */}
      <div className="fixed top-8 left-8 z-50">
        <span
          className="text-[10px] tracking-[0.4em] uppercase transition-colors duration-500"
          style={{ color: currentTheme.textSubtle }}
        >
          {sections[currentSection]}
        </span>
      </div>

      {/* Progress bar */}
      <div
        className="fixed bottom-8 left-8 right-24 h-[2px] z-50 rounded-full overflow-hidden transition-colors duration-500"
        style={{ backgroundColor: currentTheme.border }}
      >
        <div
          className="h-full rounded-full transition-all duration-150 ease-out"
          style={{
            width: `${progress * 100}%`,
            backgroundColor: currentTheme.textSubtle,
          }}
        />
      </div>

      {/* Velocity indicator - subtle skew based on scroll speed */}
      <div
        className="fixed inset-0 pointer-events-none z-[5] transition-transform duration-300"
        style={{
          transform: `skewX(${velocity * 0.02}deg)`,
        }}
      />

      {/* Tutorial */}
      <HowItWorksTutorial open={showTutorial} onClose={() => setShowTutorial(false)} />
    </div>
  );
}