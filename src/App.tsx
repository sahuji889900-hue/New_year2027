import React, { useState, useEffect, useRef, useMemo } from 'react';

type Step = 'GREETING' | 'FIREWORKS' | 'PROMISES' | 'TOAST' | 'MEMORIES' | 'SORRY' | 'FINALE';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  color: string;
  size: number;
  decay: number;
}

interface Rocket {
  x: number;
  y: number;
  targetY: number;
  vy: number;
  color: string;
}

// Add your background videos from public/ here (keep each under 25 MB for Cloudflare)
const BACKGROUND_VIDEOS = ['/v1.mp4', '/v2.mp4'];

// Pages where the background videos will play
const VIDEO_STEPS: Step[] = ['PROMISES', 'TOAST', 'MEMORIES', 'SORRY', 'FINALE'];

const WISHES = [
  'May 2027 bring endless peace, laughter, and magic into your life...',
  'May every dream you hold in your heart bloom brighter than ever...',
  'And may every single day of this new year feel a little warmer because we have each other.',
];

const PROMISES = [
  'I promise to always be your safest space and your loudest cheerleader.',
  'I promise to make you smile, even on the most exhausting days.',
  'I promise to hold your hand through every high and low of 2027.',
  'I promise to choose you, cherish you, and love you a little more every day.',
];

const PHOTOS = [
  { src: '/1.jpeg', caption: 'My favorite smile', rotate: -6 },
  { src: '/2.jpeg', caption: 'My peace & home', rotate: 5 },
  { src: '/3.jpeg', caption: 'Every moment with you', rotate: -4 },
  { src: '/4.jpeg', caption: 'Us, always ❤️', rotate: 6 },
  { src: '/5.jpeg', caption: 'My biggest blessing', rotate: -5 },
  { src: '/6.jpeg', caption: 'Forever to go', rotate: 3 },
];

const FINALE_LINES = [
  'Another year begins, and my favorite part of it is still you.',
  'Thank you for being my calm, my joy, and my greatest adventure.',
  'No matter where 2027 takes us, my heart is always right beside yours.',
  'Happy New Year, my dearest Bub.',
];

export default function App() {
  const [step, setStep] = useState<Step>('GREETING');
  const [wishIndex, setWishIndex] = useState<number>(0);
  const [confettiKey, setConfettiKey] = useState<number>(0);
  const [clinked, setClinked] = useState<boolean>(false);
  const [photoIndex, setPhotoIndex] = useState<number>(0);
  const [visibleLines, setVisibleLines] = useState<number>(0);

  // Background video state
  const [bgVideoIndex, setBgVideoIndex] = useState<number>(0);
  const [isMuted, setIsMuted] = useState<boolean>(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bgVideoRef = useRef<HTMLVideoElement | null>(null);

  const isVideoActive = VIDEO_STEPS.includes(step) && BACKGROUND_VIDEOS.length > 0;

  // Ensure background video plays smoothly whenever it becomes active or switches clips
  useEffect(() => {
    if (!isVideoActive) return;
    const videoEl = bgVideoRef.current;
    if (!videoEl) return;

    videoEl.muted = isMuted;
    videoEl.play().catch(() => {
      // Fallback to muted if the browser blocks unmuted autoplay
      videoEl.muted = true;
      setIsMuted(true);
      videoEl.play().catch(() => {});
    });
  }, [isVideoActive, bgVideoIndex, isMuted]);

  const handleNextBgVideo = () => {
    setBgVideoIndex((prev) => (prev + 1) % BACKGROUND_VIDEOS.length);
  };

  const toggleSound = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (bgVideoRef.current) {
      bgVideoRef.current.muted = nextMuted;
      bgVideoRef.current.play().catch(() => {});
    }
  };

  const stars = useMemo(
    () =>
      Array.from({ length: 75 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        top: Math.random() * 100,
        size: Math.random() * 2.5 + 1,
        delay: Math.random() * 4,
        duration: Math.random() * 2.5 + 2,
      })),
    []
  );

  const confettiPieces = useMemo(
    () =>
      Array.from({ length: 55 }, (_, i) => ({
        id: i,
        left: 50 + (Math.random() - 0.5) * 20,
        tx: (Math.random() - 0.5) * 90,
        ty: -(Math.random() * 55 + 25),
        rot: Math.random() * 720 - 360,
        color: ['#ffd700', '#ff9ec4', '#fff5d6', '#c084fc', '#fbbf24'][i % 5],
        delay: Math.random() * 0.25,
        size: Math.random() * 7 + 5,
      })),
    [confettiKey]
  );

  // Fireworks canvas animation
  useEffect(() => {
    const showFireworks = step === 'FIREWORKS' || step === 'TOAST' || step === 'FINALE';
    if (!showFireworks) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    const rockets: Rocket[] = [];
    const particles: Particle[] = [];
    const colors = ['#ffd700', '#ffdf85', '#ff9ec4', '#e879f9', '#ffffff', '#f59e0b'];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const launchRocket = () => {
      rockets.push({
        x: Math.random() * canvas.width * 0.8 + canvas.width * 0.1,
        y: canvas.height + 10,
        targetY: Math.random() * canvas.height * 0.45 + canvas.height * 0.1,
        vy: -(Math.random() * 4 + 7),
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    };

    const explode = (x: number, y: number, baseColor: string) => {
      const count = step === 'FINALE' ? 28 : 48;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
        const speed = Math.random() * 4.5 + 1.5;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          color: Math.random() > 0.35 ? baseColor : '#ffd700',
          size: Math.random() * 2.5 + 1.2,
          decay: Math.random() * 0.014 + 0.01,
        });
      }
    };

    launchRocket();
    setTimeout(launchRocket, 350);

    const intervalMs = step === 'FINALE' ? 1600 : 750;
    const launcher = window.setInterval(launchRocket, intervalMs);

    const animate = () => {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.globalCompositeOperation = 'lighter';

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.y += r.vy;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = r.color;
        ctx.fill();

        if (r.y <= r.targetY) {
          explode(r.x, r.y, r.color);
          rockets.splice(i, 1);
        }
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.05;
        p.vx *= 0.985;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      animId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      clearInterval(launcher);
      window.removeEventListener('resize', resize);
    };
  }, [step]);

  useEffect(() => {
    if (step !== 'FIREWORKS') {
      setWishIndex(0);
      return;
    }
    const timers = WISHES.map((_, idx) =>
      window.setTimeout(() => setWishIndex(idx + 1), (idx + 1) * 1800)
    );
    return () => timers.forEach(clearTimeout);
  }, [step]);

  useEffect(() => {
    if (step !== 'TOAST') {
      setClinked(false);
      return;
    }
    const t = window.setTimeout(() => setClinked(true), 700);
    return () => clearTimeout(t);
  }, [step]);

  useEffect(() => {
    if (step !== 'FINALE') {
      setVisibleLines(0);
      return;
    }
    const total = FINALE_LINES.length + 2;
    const timers = Array.from({ length: total }, (_, idx) =>
      window.setTimeout(() => setVisibleLines(idx + 1), (idx + 1) * 1400)
    );
    return () => timers.forEach(clearTimeout);
  }, [step]);

  const handleRestart = () => {
    setPhotoIndex(0);
    setClinked(false);
    setWishIndex(0);
    setVisibleLines(0);
    setBgVideoIndex(0);
    setStep('GREETING');
  };

  return (
    <div
      className="relative min-h-screen w-full overflow-hidden text-white flex flex-col items-center justify-center px-4 py-10 select-none transition-all duration-1000"
      style={{
        background:
          step === 'FINALE'
            ? 'radial-gradient(circle at 50% 65%, #4a235a 0%, #240b36 48%, #0d041a 100%)'
            : 'radial-gradient(circle at 50% 25%, #2e1052 0%, #17082e 55%, #090314 100%)',
        fontFamily: "'Montserrat', sans-serif",
      }}
    >
      <style
        dangerouslySetInnerHTML={{
          __html: `
            @import url('https://fonts.googleapis.com/css2?family=Great+Vibes&family=Montserrat:wght@300;400;500;600&family=Caveat:wght@500;700&display=swap');
            .font-cursive { font-family: 'Great Vibes', cursive; }
            .font-hand { font-family: 'Caveat', cursive; }

            @keyframes twinkle {
              0%, 100% { opacity: 0.25; transform: scale(0.8); }
              50% { opacity: 1; transform: scale(1.3); }
            }
            @keyframes fadeUp {
              0% { opacity: 0; transform: translateY(20px); }
              100% { opacity: 1; transform: translateY(0); }
            }
            @keyframes floatCard {
              0%, 100% { transform: translateY(0px); }
              50% { transform: translateY(-6px); }
            }
            @keyframes confettiPop {
              0% { opacity: 1; transform: translate(0, 0) rotate(0deg) scale(0.6); }
              75% { opacity: 1; }
              100% { opacity: 0; transform: translate(var(--tx), var(--ty)) rotate(var(--rot)) scale(1.1); }
            }
            @keyframes polaroidZoom {
              0% { opacity: 0; transform: scale(0.75) rotate(-4deg); }
              100% { opacity: 1; transform: scale(1) rotate(0deg); }
            }
            @keyframes glowPulse {
              0%, 100% { box-shadow: 0 0 18px rgba(255, 215, 0, 0.45), 0 0 36px rgba(255, 215, 0, 0.2); }
              50% { box-shadow: 0 0 28px rgba(255, 215, 0, 0.8), 0 0 55px rgba(255, 215, 0, 0.35); }
            }
            .animate-fadeUp { animation: fadeUp 0.9s ease forwards; }
            .animate-float { animation: floatCard 3.6s ease-in-out infinite; }
            .animate-polaroid { animation: polaroidZoom 0.65s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
            .gold-btn {
              background: linear-gradient(135deg, #f6d365 0%, #ffd700 45%, #d4af37 100%);
              color: #260b3d;
              font-weight: 600;
              border-radius: 9999px;
              animation: glowPulse 2.4s ease-in-out infinite;
              transition: transform 0.25s ease;
            }
            .gold-btn:hover { transform: scale(1.06); }
            .gold-btn:active { transform: scale(0.97); }
          `,
        }}
      />

      {/* ==================== AMBIENT BACKGROUND VIDEO LAYER ==================== */}
      {isVideoActive && (
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
          <video
            ref={bgVideoRef}
            key={BACKGROUND_VIDEOS[bgVideoIndex]}
            src={BACKGROUND_VIDEOS[bgVideoIndex]}
            autoPlay
            playsInline
            muted={isMuted}
            loop={BACKGROUND_VIDEOS.length === 1}
            onEnded={handleNextBgVideo}
            className="w-full h-full object-cover opacity-45 scale-105 transition-opacity duration-1000"
          />
          {/* Soft purple-dark veil so foreground cards and text stay crisp */}
          <div
            className="absolute inset-0"
            style={{
              background:
                step === 'FINALE'
                  ? 'radial-gradient(circle at 50% 60%, rgba(74, 35, 90, 0.55) 0%, rgba(13, 4, 26, 0.78) 100%)'
                  : 'linear-gradient(180deg, rgba(23, 8, 46, 0.65) 0%, rgba(9, 3, 20, 0.72) 100%)',
            }}
          />
        </div>
      )}

      {/* Sound Toggle Button (visible once background videos start) */}
      {isVideoActive && (
        <button
          onClick={toggleSound}
          className="fixed top-4 right-4 z-40 bg-black/40 hover:bg-black/60 backdrop-blur-md border border-[#ffd700]/40 text-[#ffe599] text-xs sm:text-sm px-4 py-2 rounded-full transition-colors cursor-pointer"
        >
          {isMuted ? '🔇 Unmute Video' : '🔊 Sound On'}
        </button>
      )}

      {/* Twinkling Golden Stars */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-[1]">
        {stars.map((s) => (
          <span
            key={s.id}
            className="absolute rounded-full bg-[#ffe899]"
            style={{
              left: `${s.left}%`,
              top: `${s.top}%`,
              width: `${s.size}px`,
              height: `${s.size}px`,
              boxShadow: '0 0 6px #ffd700',
              animation: `twinkle ${s.duration}s ease-in-out ${s.delay}s infinite`,
            }}
          />
        ))}
      </div>

      {/* Warm Golden Glow Aura on Finale */}
      {step === 'FINALE' && (
        <div
          className="pointer-events-none fixed inset-0 z-[2] transition-opacity duration-1000"
          style={{
            background:
              'radial-gradient(circle at 50% 60%, rgba(255, 200, 87, 0.24) 0%, rgba(255, 170, 50, 0.06) 45%, transparent 72%)',
          }}
        />
      )}

      {/* Fireworks Canvas */}
      {(step === 'FIREWORKS' || step === 'TOAST' || step === 'FINALE') && (
        <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-10" />
      )}

      {/* ==================== SCENE 1: GREETING ==================== */}
      {step === 'GREETING' && (
        <div className="relative z-20 flex flex-col items-center text-center max-w-2xl animate-fadeUp">
          <span className="text-xs md:text-sm tracking-[0.35em] uppercase text-[#ffd700]/80 mb-4">
            Welcome to 2027 ✨
          </span>
          <h1
            className="font-cursive text-6xl sm:text-7xl md:text-8xl text-[#ffe599] leading-tight mb-4"
            style={{ textShadow: '0 0 28px rgba(255, 215, 0, 0.45)' }}
          >
            Happy New Year,
            <br />
            Bub
          </h1>
          <p className="text-white/80 text-base md:text-lg font-light max-w-md mb-10">
            I made a little piece of the night sky just for you. Ready to unwrap your 2027?
          </p>
          <button
            onClick={() => setStep('FIREWORKS')}
            className="gold-btn px-9 py-4 text-base md:text-lg tracking-wide cursor-pointer"
          >
            Open Your Surprise ✨
          </button>
        </div>
      )}

      {/* ==================== SCENE 2: FIREWORKS & WISHES ==================== */}
      {step === 'FIREWORKS' && (
        <div className="relative z-20 flex flex-col items-center text-center max-w-2xl space-y-6">
          <h2
            className="font-cursive text-5xl md:text-6xl text-[#ffd700] mb-2"
            style={{ textShadow: '0 0 20px rgba(255,215,0,0.5)' }}
          >
            Wishes for 2027
          </h2>

          <div className="space-y-5 min-h-[220px] flex flex-col justify-center">
            {WISHES.map((wish, idx) =>
              idx < wishIndex ? (
                <p
                  key={idx}
                  className="text-lg md:text-2xl text-white/95 font-light leading-relaxed bg-white/5 backdrop-blur-sm border border-[#ffd700]/20 rounded-2xl px-6 py-4 animate-fadeUp"
                >
                  {wish}
                </p>
              ) : null
            )}
          </div>

          {wishIndex >= WISHES.length && (
            <button
              onClick={() => {
                setConfettiKey((k) => k + 1);
                setStep('PROMISES');
              }}
              className="gold-btn px-8 py-3.5 text-base md:text-lg mt-4 cursor-pointer animate-fadeUp"
            >
              My Promises for 2027 🎉
            </button>
          )}
        </div>
      )}

      {/* ==================== SCENE 3: CONFETTI & PROMISE CARDS (BG VIDEO STARTS HERE) ==================== */}
      {step === 'PROMISES' && (
        <div className="relative z-20 flex flex-col items-center text-center max-w-4xl w-full">
          <div
            key={confettiKey}
            className="pointer-events-none fixed inset-0 overflow-hidden z-30"
          >
            {confettiPieces.map((c) => (
              <span
                key={c.id}
                className="absolute rounded-sm"
                style={
                  {
                    left: `${c.left}%`,
                    top: '42%',
                    width: `${c.size}px`,
                    height: `${c.size * 1.6}px`,
                    backgroundColor: c.color,
                    '--tx': `${c.tx}vw`,
                    '--ty': `${c.ty}vh`,
                    '--rot': `${c.rot}deg`,
                    animation: `confettiPop 1.8s cubic-bezier(0.15, 0.85, 0.35, 1) ${c.delay}s forwards`,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>

          <button
            onClick={() => setConfettiKey((k) => k + 1)}
            title="Tap for more confetti!"
            className="text-5xl md:text-6xl mb-3 hover:scale-110 transition-transform cursor-pointer"
          >
            🎉
          </button>
          <h2 className="font-cursive text-5xl md:text-6xl text-[#ffe599] mb-2">
            My Promises to You
          </h2>
          <p className="text-white/75 text-sm mb-8">(tap the popper for more confetti)</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 w-full max-w-3xl mb-10">
            {PROMISES.map((promise, idx) => (
              <div
                key={idx}
                className="bg-[#fff8eb]/95 text-[#3b1c4a] rounded-2xl p-6 shadow-2xl border-2 border-[#f3d18c] animate-float text-left"
                style={{ animationDelay: `${idx * 0.45}s` }}
              >
                <span className="text-xs uppercase tracking-widest text-[#b8860b] font-semibold">
                  Promise #{idx + 1}
                </span>
                <p className="font-hand text-2xl md:text-3xl mt-2 leading-snug text-[#2d123b]">
                  {promise}
                </p>
              </div>
            ))}
          </div>

          <button
            onClick={() => setStep('TOAST')}
            className="gold-btn px-8 py-3.5 text-base md:text-lg cursor-pointer"
          >
            Let’s Toast to 2027 🥂
          </button>
        </div>
      )}

      {/* ==================== SCENE 4: VIRTUAL CHAMPAGNE TOAST ==================== */}
      {step === 'TOAST' && (
        <div className="relative z-20 flex flex-col items-center text-center max-w-xl animate-fadeUp">
          <h2 className="font-cursive text-5xl md:text-6xl text-[#ffe599] mb-8">
            Cheers to Us
          </h2>

          <div
            onClick={() => setClinked((c) => !c)}
            className="relative flex items-center justify-center h-56 w-72 mb-6 cursor-pointer"
          >
            <svg
              viewBox="0 0 100 180"
              className="w-24 h-44 transition-transform duration-700 ease-out"
              style={{
                transform: clinked
                  ? 'translateX(14px) rotate(18deg)'
                  : 'translateX(-18px) rotate(-6deg)',
              }}
            >
              <path
                d="M25 15 L75 15 L68 78 C66 96 58 105 50 105 C42 105 34 96 32 78 Z"
                fill="rgba(255, 223, 128, 0.35)"
                stroke="#ffd700"
                strokeWidth="3"
              />
              <path
                d="M30 42 L70 42 L67 78 C65 94 57 102 50 102 C43 102 35 94 33 78 Z"
                fill="rgba(255, 215, 0, 0.65)"
              />
              <line x1="50" y1="105" x2="50" y2="160" stroke="#ffd700" strokeWidth="3" />
              <ellipse cx="50" cy="162" rx="22" ry="6" fill="none" stroke="#ffd700" strokeWidth="3" />
            </svg>

            {clinked && <div className="absolute top-6 text-4xl animate-ping">✨</div>}

            <svg
              viewBox="0 0 100 180"
              className="w-24 h-44 transition-transform duration-700 ease-out"
              style={{
                transform: clinked
                  ? 'translateX(-14px) rotate(-18deg)'
                  : 'translateX(18px) rotate(6deg)',
              }}
            >
              <path
                d="M25 15 L75 15 L68 78 C66 96 58 105 50 105 C42 105 34 96 32 78 Z"
                fill="rgba(255, 223, 128, 0.35)"
                stroke="#ffd700"
                strokeWidth="3"
              />
              <path
                d="M30 42 L70 42 L67 78 C65 94 57 102 50 102 C43 102 35 94 33 78 Z"
                fill="rgba(255, 215, 0, 0.65)"
              />
              <line x1="50" y1="105" x2="50" y2="160" stroke="#ffd700" strokeWidth="3" />
              <ellipse cx="50" cy="162" rx="22" ry="6" fill="none" stroke="#ffd700" strokeWidth="3" />
            </svg>
          </div>

          <p className="text-lg md:text-xl text-white/95 font-light mb-8 max-w-md">
            To late-night talks, endless laughs, and a lifetime of new years together.
          </p>

          <button
            onClick={() => setStep('MEMORIES')}
            className="gold-btn px-8 py-3.5 text-base md:text-lg cursor-pointer"
          >
            Our Favorite Memories ❤️
          </button>
        </div>
      )}

      {/* ==================== SCENE 5: POLAROID PHOTO STACK ==================== */}
      {step === 'MEMORIES' && (
        <div className="relative z-20 flex flex-col items-center text-center max-w-3xl w-full animate-fadeUp">
          <h2 className="font-cursive text-5xl md:text-6xl text-[#ffe599] mb-6">
            Moments I Treasure
          </h2>

          <div
            className="relative bg-black/30 backdrop-blur-md border border-[#ffd700]/40 rounded-3xl p-6 sm:p-8 flex flex-col items-center mb-8 w-full max-w-md"
            style={{ boxShadow: '0 0 40px rgba(255, 180, 200, 0.22)' }}
          >
            <div className="text-2xl mb-3">💖</div>

            {photoIndex < PHOTOS.length ? (
              <div
                key={photoIndex}
                onClick={() => setPhotoIndex((i) => i + 1)}
                className="bg-[#fffdf9] p-3 pb-10 rounded-sm shadow-2xl w-64 sm:w-72 cursor-pointer animate-polaroid"
              >
                <img
                  src={PHOTOS[photoIndex].src}
                  alt={PHOTOS[photoIndex].caption}
                  className="w-full aspect-[4/5] object-cover rounded-[2px]"
                />
                <p className="font-hand text-2xl text-[#3b1c4a] mt-3">
                  {PHOTOS[photoIndex].caption}
                </p>
              </div>
            ) : (
              <div className="py-10 text-center">
                <p className="font-cursive text-4xl text-[#ffe599] mb-2">
                  Every memory with you is gold
                </p>
                <p className="text-white/80 text-sm">
                  And we have so many more to make in 2027.
                </p>
              </div>
            )}

            <div className="mt-6">
              {photoIndex < PHOTOS.length ? (
                <button
                  onClick={() => setPhotoIndex((i) => i + 1)}
                  className="gold-btn px-7 py-2.5 text-sm md:text-base cursor-pointer"
                >
                  {photoIndex === PHOTOS.length - 1
                    ? 'Add to Stack ✨'
                    : `Next Memory (${photoIndex + 1}/${PHOTOS.length}) →`}
                </button>
              ) : (
                <button
                  onClick={() => setStep('SORRY')}
                  className="gold-btn px-8 py-3.5 text-base md:text-lg cursor-pointer"
                >
                  One Honest Note for You 🤍
                </button>
              )}
            </div>
          </div>

          {photoIndex > 0 && (
            <div className="flex flex-wrap justify-center items-center gap-3 max-w-2xl">
              {PHOTOS.slice(0, photoIndex).map((p, idx) => (
                <div
                  key={idx}
                  onClick={() => setPhotoIndex(idx)}
                  title="Tap to view again"
                  className="bg-[#fffdf9] p-1.5 pb-4 rounded-sm shadow-lg w-20 sm:w-24 cursor-pointer transition-transform duration-300 hover:scale-125 hover:z-30"
                  style={{ transform: `rotate(${p.rotate}deg)` }}
                >
                  <img
                    src={p.src}
                    alt={p.caption}
                    className="w-full aspect-square object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ==================== SCENE 6: HEARTFELT SORRY NOTE ==================== */}
      {step === 'SORRY' && (
        <div className="relative z-20 flex flex-col items-center text-center max-w-2xl w-full animate-fadeUp">
          <h2 className="font-cursive text-5xl md:text-6xl text-[#ffe599] mb-6">
            Before We Step Into 2027...
          </h2>

          <div className="bg-[#fff8eb]/95 text-[#3b1c4a] rounded-2xl p-7 sm:p-10 shadow-2xl border-2 border-[#f3d18c] text-left w-full mb-8">
            <p className="font-hand text-2xl sm:text-3xl leading-relaxed text-[#2d123b] space-y-4">
              <span className="block">My dearest Bub,</span>
              <span className="block">
                I am truly sorry for every time I hurt you, made you feel unheard, or let my
                imperfections get in the way of your smile. You never deserved even a single
                moment of sadness because of me.
              </span>
              <span className="block">
                Thank you for your patience, your grace, and for still holding my hand. I don’t
                just want to say sorry—I want to show you every single day in 2027 how deeply I
                value you and how hard I will always try for us.
              </span>
              <span className="block text-right text-[#8b3a3a] pt-2">
                Always yours, with all my heart 🤍
              </span>
            </p>
          </div>

          <button
            onClick={() => setStep('FINALE')}
            className="gold-btn px-8 py-3.5 text-base md:text-lg cursor-pointer"
          >
            Read My Final Wish ✨
          </button>
        </div>
      )}

      {/* ==================== SCENE 7: FINAL ROMANTIC DECLARATION ==================== */}
      {step === 'FINALE' && (
        <div className="relative z-20 flex flex-col items-center text-center max-w-2xl px-4 space-y-5">
          {FINALE_LINES.map((line, idx) =>
            idx < visibleLines ? (
              <p
                key={idx}
                className="text-lg sm:text-xl md:text-2xl text-[#fff6e0]/95 font-light leading-relaxed animate-fadeUp"
              >
                {line}
              </p>
            ) : null
          )}

          {visibleLines >= FINALE_LINES.length + 1 && (
            <h1
              className="font-cursive text-5xl sm:text-6xl md:text-7xl text-[#ffd700] pt-6 leading-tight animate-fadeUp"
              style={{ textShadow: '0 0 32px rgba(255, 215, 0, 0.7)' }}
            >
              You are my 2027.
              <br />
              You are my love.
            </h1>
          )}

          {visibleLines >= FINALE_LINES.length + 2 && (
            <div className="pt-4 flex flex-col items-center space-y-6 animate-fadeUp">
              <p className="font-hand text-3xl text-[#ffe599]">
                — Forever yours, your to-be Dr. ❤️
              </p>
              <button
                onClick={handleRestart}
                className="text-xs uppercase tracking-widest text-white/60 hover:text-[#ffd700] border border-white/20 hover:border-[#ffd700]/50 rounded-full px-5 py-2 transition-colors cursor-pointer"
              >
                Replay Surprise ↺
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}