import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { DigitRoll } from './lib/DigitRoll';
import { FlashCut } from './lib/FlashCut';
import { mulberry32 } from './lib/helpers/rand';

// Product-derived design tokens (AirPods Max — Space Gray)
const TOKENS = {
  obsidian: '#060709',
  graphite: '#11141A',
  silver: '#ECEEF1',
  aluminum: '#A4ABB6',
  dim: '#68707C',
  champagne: '#E5D2B2',
  pearl: '#F5F5F7',
  ink: '#111216',
  fontSans: '"Liberation Sans", "DejaVu Sans", -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif',
  fontMono: '"DejaVu Sans Mono", "Liberation Mono", ui-monospace, monospace',
};

const CLAMP = { extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const };
const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);
const EASE_INOUT = Easing.bezier(0.42, 0, 0.2, 1);

/** Deterministic seeded dust motes for Shot 1 volumetric spotlight cone. */
const DustMotes: React.FC<{ count?: number; frame: number }> = ({ count = 28, frame }) => {
  const motes = React.useMemo(() => {
    const rng = mulberry32(20261228);
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      x: 34 + rng() * 58, // percentage within spotlight region
      y: rng() * 92,
      r: 1.2 + rng() * 2.2,
      speed: 0.08 + rng() * 0.14,
      phase: rng() * Math.PI * 2,
      op: 0.18 + rng() * 0.42,
    }));
  }, [count]);

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {motes.map((m) => {
        const y = ((m.y - frame * m.speed * 0.45) % 100 + 100) % 100;
        const x = m.x + Math.sin(frame * 0.025 + m.phase) * 0.8;
        const twinkle = 0.6 + 0.4 * Math.sin(frame * 0.06 + m.phase * 2);
        return (
          <div
            key={m.id}
            style={{
              position: 'absolute',
              left: `${x}%`,
              top: `${y}%`,
              width: m.r * 2,
              height: m.r * 2,
              borderRadius: '50%',
              background: TOKENS.champagne,
              opacity: m.op * twinkle,
              boxShadow: `0 0 ${m.r * 4}px ${TOKENS.champagne}`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Subtle film-like vignette + hairline top/bottom editorial bar */
const EditorialFrame: React.FC<{ light?: boolean; chapter?: string }> = ({ light, chapter }) => {
  const fg = light ? 'rgba(17,18,22,0.5)' : 'rgba(236,238,241,0.42)';
  const rule = light ? 'rgba(17,18,22,0.12)' : 'rgba(236,238,241,0.10)';
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <div
        style={{
          position: 'absolute',
          top: 42,
          left: 72,
          right: 72,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontFamily: TOKENS.fontMono,
          fontSize: 13,
          letterSpacing: '0.24em',
          color: fg,
          textTransform: 'uppercase',
        }}
      >
        <span>AIRPODS MAX</span>
        <span style={{ flex: 1, height: 1, background: rule, margin: '0 28px' }} />
        <span>{chapter || 'SPACE GRAY'}</span>
      </div>
    </AbsoluteFill>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// SHOT 1 (0 -> 132f, 4.4s): spotlight-hero-card theater opening on hero_dark.jpg
// ─────────────────────────────────────────────────────────────────────────────
const ShotOpen: React.FC = () => {
  const frame = useCurrentFrame();

  // Power-on switch curve ("推闸" from spotlight-hero-card recipe: f0-6 bright -> flash dip -> lock)
  const power =
    frame < 8
      ? interpolate(frame, [0, 3, 5, 8], [0.0, 1.0, 0.58, 0.94], CLAMP)
      : interpolate(frame, [8, 28, 132], [0.94, 1.0, 1.0], CLAMP);

  // Spotlight center sweeps smoothly onto the anodized earcup
  const spotX = interpolate(frame, [0, 42, 132], [48, 66, 67], {
    ...CLAMP,
    easing: EASE_OUT,
  });
  const spotY = interpolate(frame, [0, 42, 132], [38, 52, 50], {
    ...CLAMP,
    easing: EASE_OUT,
  });

  // Gentle dolly push on the real dark glass reflection shot
  const imgScale = interpolate(frame, [0, 132], [1.0, 1.09], {
    ...CLAMP,
    easing: EASE_OUT,
  });

  // Left-third editorial title stagger
  const titleOp = interpolate(frame, [20, 42], [0, 1], CLAMP);
  const titleY = interpolate(frame, [20, 46], [28, 0], { ...CLAMP, easing: EASE_OUT });
  const tracking = interpolate(frame, [20, 56], [0.16, 0.04], { ...CLAMP, easing: EASE_OUT });
  const lineW = interpolate(frame, [38, 68], [0, 108], { ...CLAMP, easing: EASE_OUT });
  const subOp = interpolate(frame, [44, 68], [0, 1], CLAMP);

  return (
    <AbsoluteFill style={{ backgroundColor: '#000000', overflow: 'hidden' }}>
      {/* Seamless dark studio photo melting cleanly into pure black */}
      <div
        style={{
          position: 'absolute',
          left: 560,
          top: -60,
          width: 1200,
          height: 1200,
          transform: `scale(${imgScale})`,
          transformOrigin: '52% 48%',
          opacity: power,
        }}
      >
        <Img
          src={staticFile('images/hero_dark.jpg')}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            filter: 'contrast(1.08) brightness(1.04)',
          }}
        />
        {/* Soft feathered black mask eliminates any edge line */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(ellipse 48% 48% at 50% 48%, transparent 46%, rgba(0,0,0,0.85) 78%, #000 98%)',
          }}
        />
      </div>

      {/* Volumetric tungsten spotlight beam from upper right */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          opacity: power * 0.48,
          background: `radial-gradient(circle at ${spotX}% ${spotY}%, rgba(235,214,178,0.22) 0%, rgba(235,214,178,0.06) 24%, transparent 56%)`,
          mixBlendMode: 'screen',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: -280,
          left: '38%',
          width: 980,
          height: 1460,
          pointerEvents: 'none',
          opacity: power * 0.14,
          transform: `rotate(${interpolate(frame, [0, 50], [-14, -6], { ...CLAMP, easing: EASE_OUT })}deg)`,
          background:
            'radial-gradient(ellipse 52% 85% at 50% 10%, rgba(242,226,196,0.92) 0%, rgba(229,210,178,0.34) 48%, transparent 88%)',
          filter: 'blur(72px)',
          mixBlendMode: 'screen',
        }}
      />

      <DustMotes frame={frame} />

      {/* Left-third hero wordmark */}
      <div
        style={{
          position: 'absolute',
          left: 112,
          top: 392,
          width: 680,
          opacity: titleOp,
          transform: `translateY(${titleY}px)`,
        }}
      >
        <div
          style={{
            fontFamily: TOKENS.fontMono,
            fontSize: 15,
            letterSpacing: '0.32em',
            color: TOKENS.champagne,
            marginBottom: 20,
          }}
        >
          01 / DESIGN
        </div>
        <div
          style={{
            fontFamily: TOKENS.fontSans,
            fontWeight: 700,
            fontSize: 82,
            lineHeight: 0.98,
            letterSpacing: `${tracking}em`,
            color: TOKENS.silver,
          }}
        >
          AIRPODS
          <br />
          MAX
        </div>
        <div
          style={{
            width: lineW,
            height: 2,
            marginTop: 28,
            marginBottom: 24,
            background: `linear-gradient(90deg, ${TOKENS.champagne}, rgba(229,210,178,0.1))`,
          }}
        />
        <div
          style={{
            fontFamily: TOKENS.fontSans,
            fontWeight: 400,
            fontSize: 28,
            letterSpacing: '-0.01em',
            color: TOKENS.aluminum,
            opacity: subOp,
          }}
        >
          Silence, sculpted in anodized aluminum.
        </div>
      </div>

      <EditorialFrame chapter="OVER-EAR" />
    </AbsoluteFill>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// SHOT 2 (132 -> 318f, 6.2s): Alpha-cutout floating 2.5D hero + leader callouts
// ─────────────────────────────────────────────────────────────────────────────
const CalloutPill: React.FC<{
  side: 'left' | 'right';
  x: number;
  y: number;
  lineLen: number;
  label: string;
  detail: string;
  delay: number;
}> = ({ side, x, y, lineLen, label, detail, delay }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [delay, delay + 20], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const tx = side === 'left' ? -18 * (1 - p) : 18 * (1 - p);

  return (
    <div
      style={{
        position: 'absolute',
        left: side === 'left' ? x - lineLen - 340 : x,
        top: y - 28,
        display: 'flex',
        flexDirection: side === 'left' ? 'row-reverse' : 'row',
        alignItems: 'center',
        opacity: p,
        transform: `translateX(${tx}px)`,
      }}
    >
      {/* Anchor dot on product */}
      <div
        style={{
          width: 11,
          height: 11,
          borderRadius: '50%',
          background: TOKENS.champagne,
          boxShadow: `0 0 18px ${TOKENS.champagne}`,
          flexShrink: 0,
        }}
      />
      {/* Hairline connector */}
      <div
        style={{
          width: lineLen * p,
          height: 1.5,
          background: `rgba(229,210,178,0.58)`,
          flexShrink: 0,
        }}
      />
      {/* Glass label card */}
      <div
        style={{
          width: 340,
          padding: '16px 22px',
          borderRadius: 12,
          background: 'rgba(20,23,30,0.82)',
          border: '1px solid rgba(229,210,178,0.28)',
          textAlign: side === 'left' ? 'right' : 'left',
          backdropFilter: 'blur(8px)',
        }}
      >
        <div
          style={{
            fontFamily: TOKENS.fontMono,
            fontSize: 13,
            letterSpacing: '0.2em',
            color: TOKENS.champagne,
            marginBottom: 6,
          }}
        >
          {label}
        </div>
        <div
          style={{
            fontFamily: TOKENS.fontSans,
            fontSize: 19,
            lineHeight: 1.32,
            color: TOKENS.silver,
            fontWeight: 400,
          }}
        >
          {detail}
        </div>
      </div>
    </div>
  );
};

const ShotCraft: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Spring rise with subtle tactile overshoot (inspired by spotlight-hero-card rise arc)
  const rise = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: { damping: 14, stiffness: 95, mass: 1.0 },
  });
  const floatY = Math.sin((frame - 25) * 0.06) * 8;
  const heroY = interpolate(rise, [0, 1], [110, 0]) + floatY;
  const heroScale = interpolate(rise, [0, 1], [0.88, 1.0]);
  const rotY = Math.sin(frame * 0.025) * 6.5;

  // Dual-lap scanning ring arc (chamfered champagne hairline)
  const arcOffset1 = interpolate(frame, [26, 92], [1, -0.35], { ...CLAMP, easing: EASE_INOUT });
  const arcOp1 = interpolate(frame, [24, 38, 86, 102], [0, 0.9, 0.8, 0], CLAMP);

  // Subtle floor shadow expands/softens with float height
  const shadowScale = 1.0 - floatY * 0.008;

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 68% 66% at 50% 48%, #22262F 0%, ${TOKENS.graphite} 44%, ${TOKENS.obsidian} 100%)`,
        overflow: 'hidden',
      }}
    >
      {/* Subtle geometric acoustic halo circles */}
      <svg
        width={1920}
        height={1080}
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        <circle cx={960} cy={520} r={390} fill="none" stroke="rgba(236,238,241,0.06)" strokeWidth={1.5} />
        <circle cx={960} cy={520} r={470} fill="none" stroke="rgba(236,238,241,0.04)" strokeWidth={1} />
        <circle
          cx={960}
          cy={520}
          r={390}
          fill="none"
          stroke={TOKENS.champagne}
          strokeWidth={2.5}
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray="0.22 1"
          strokeDashoffset={arcOffset1}
          opacity={arcOp1}
        />
      </svg>

      {/* Soft grounded studio shadow */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          bottom: 112,
          width: 480,
          height: 36,
          marginLeft: -240,
          borderRadius: '50%',
          background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.72) 0%, transparent 72%)',
          transform: `scaleX(${shadowScale})`,
          filter: 'blur(8px)',
        }}
      />

      {/* Alpha-cutout real AirPods Max floating in 2.5D perspective */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          perspective: 1200,
          paddingTop: 28,
        }}
      >
        <div
          style={{
            transform: `translateY(${heroY}px) scale(${heroScale}) rotateY(${rotY}deg)`,
            transformStyle: 'preserve-3d',
            filter: 'drop-shadow(0 38px 64px rgba(0,0,0,0.58))',
          }}
        >
          <Img
            src={staticFile('images/hero_cutout.png')}
            style={{
              height: 700,
              width: 'auto',
              display: 'block',
            }}
          />
        </div>
      </div>

      {/* Sequential leader-dot callouts */}
      <CalloutPill
        side="left"
        x={768}
        y={255}
        lineLen={148}
        label="KNIT MESH CANOPY"
        detail="Breathable woven arch distributes weight evenly."
        delay={52}
      />
      <CalloutPill
        side="left"
        x={694}
        y={690}
        lineLen={86}
        label="ANODIZED ALUMINUM"
        detail="Independently rotating cups seal out city noise."
        delay={22}
      />
      <CalloutPill
        side="right"
        x={1210}
        y={548}
        lineLen={118}
        label="DIGITAL CROWN"
        detail="Exact volume control, track skip, and Siri press."
        delay={88}
      />

      <EditorialFrame chapter="02 / MATERIALS" />
      <Sequence from={0} durationInFrames={12}>
        <FlashCut duration={12} />
      </Sequence>
    </AbsoluteFill>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// SHOT 3 (318 -> 510f, 6.4s): DigitRoll odometer specs + real stand macro shot
// ─────────────────────────────────────────────────────────────────────────────
const ShotSpecs: React.FC = () => {
  const frame = useCurrentFrame();

  const imgScale = interpolate(frame, [0, 192], [1.14, 1.02], { ...CLAMP, easing: EASE_OUT });
  const imgX = interpolate(frame, [0, 192], [-24, 18], { ...CLAMP, easing: EASE_INOUT });

  const stats = [
    { val: '40', unit: 'mm', label: 'CUSTOM DYNAMIC DRIVER', sub: 'High-excursion dual-neodymium ring motor', delay: 14 },
    { val: '9', unit: 'mic', label: 'PRECISION MICROPHONES', sub: '8 for Active Noise Cancellation · 2 shared for voice', delay: 56 },
    { val: '20', unit: 'hr', label: 'ALL-DAY LISTENING', sub: 'ANC + Spatial Audio on a single charge', delay: 102 },
  ];

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(135deg, ${TOKENS.obsidian} 0%, #0D1016 58%, #161A22 100%)`,
        overflow: 'hidden',
      }}
    >
      {/* Left cinema photo card (detail_stand.jpg showing breathable mesh canopy) */}
      <div
        style={{
          position: 'absolute',
          left: 84,
          top: 138,
          width: 810,
          height: 810,
          borderRadius: 28,
          overflow: 'hidden',
          border: '1px solid rgba(236,238,241,0.12)',
          boxShadow: '0 40px 90px rgba(0,0,0,0.65)',
        }}
      >
        <Img
          src={staticFile('images/detail_stand.jpg')}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: '50% 42%',
            transform: `scale(${imgScale}) translateX(${imgX}px)`,
            filter: 'contrast(1.06)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(180deg, transparent 52%, rgba(6,7,9,0.84) 100%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 38,
            bottom: 34,
            fontFamily: TOKENS.fontMono,
            fontSize: 14,
            letterSpacing: '0.24em',
            color: TOKENS.champagne,
          }}
        >
          CANOPY MESH · STAINLESS FRAME
        </div>
      </div>

      {/* Right column: DigitRoll odometer numerals */}
      <div
        style={{
          position: 'absolute',
          left: 984,
          right: 92,
          top: 148,
          bottom: 112,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: 54,
        }}
      >
        {stats.map((st, idx) => {
          const rowOp = interpolate(frame, [st.delay - 8, st.delay + 14], [0, 1], CLAMP);
          const rowY = interpolate(frame, [st.delay - 8, st.delay + 18], [22, 0], {
            ...CLAMP,
            easing: EASE_OUT,
          });
          return (
            <div
              key={idx}
              style={{
                opacity: rowOp,
                transform: `translateY(${rowY}px)`,
                paddingBottom: idx < 2 ? 38 : 0,
                borderBottom: idx < 2 ? '1px solid rgba(236,238,241,0.12)' : 'none',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 14, fontFamily: TOKENS.fontSans, fontWeight: 700 }}>
                <DigitRoll value={st.val} delay={st.delay} fontSize={106} color={TOKENS.silver} />
                <span style={{ fontSize: 38, color: TOKENS.champagne, fontWeight: 600, letterSpacing: '-0.02em' }}>
                  {st.unit}
                </span>
              </div>
              <div
                style={{
                  fontFamily: TOKENS.fontMono,
                  fontSize: 14,
                  letterSpacing: '0.24em',
                  color: TOKENS.champagne,
                  marginTop: 10,
                }}
              >
                {st.label}
              </div>
              <div
                style={{
                  fontFamily: TOKENS.fontSans,
                  fontSize: 22,
                  color: TOKENS.aluminum,
                  marginTop: 6,
                }}
              >
                {st.sub}
              </div>
            </div>
          );
        })}
      </div>

      <EditorialFrame chapter="03 / ACOUSTICS" />
    </AbsoluteFill>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// SHOT 4 (510 -> 642f, 4.4s): paparazzi-flash tri-crop rhythm beat cut
// ─────────────────────────────────────────────────────────────────────────────
const ShotRhythm: React.FC = () => {
  const frame = useCurrentFrame();

  const cuts = [
    {
      img: 'images/detail_stand.jpg',
      word: 'BREATHABLE',
      sub: 'Tensioned acoustic mesh canopy',
      pos: '50% 24%',
      z0: 1.55,
      z1: 1.72,
    },
    {
      img: 'images/hero_dark.jpg',
      word: 'TACTILE',
      sub: 'Precision-milled anodized earcups',
      pos: '62% 58%',
      z0: 1.32,
      z1: 1.48,
    },
    {
      img: 'images/lifestyle_desk.jpg',
      word: 'IMMERSIVE',
      sub: 'Transparency mode with one press',
      pos: '54% 48%',
      z0: 1.04,
      z1: 1.16,
    },
  ];

  const idx = Math.min(2, Math.floor(frame / 44));
  const local = frame - idx * 44;
  const c = cuts[idx];
  const scale = interpolate(local, [0, 44], [c.z0, c.z1], { ...CLAMP, easing: EASE_OUT });
  const textY = interpolate(local, [2, 18], [24, 0], { ...CLAMP, easing: EASE_OUT });
  const textOp = interpolate(local, [0, 10], [0, 1], CLAMP);

  // Subtle concentric acoustic wave pulse synchronized to each cut
  const ringR = interpolate(local, [0, 44], [140, 620], { ...CLAMP, easing: EASE_OUT });
  const ringOp = interpolate(local, [0, 8, 44], [0, 0.36, 0], CLAMP);

  return (
    <AbsoluteFill style={{ backgroundColor: TOKENS.obsidian, overflow: 'hidden' }}>
      <Img
        src={staticFile(c.img)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: c.pos,
          transform: `scale(${scale})`,
          filter: 'brightness(0.68) contrast(1.12)',
        }}
      />

      {/* Acoustic radial pulse */}
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        <circle cx={960} cy={540} r={ringR} fill="none" stroke={TOKENS.champagne} strokeWidth={2} opacity={ringOp} />
        <circle cx={960} cy={540} r={ringR * 0.72} fill="none" stroke="#FFFFFF" strokeWidth={1.2} opacity={ringOp * 0.6} />
      </svg>

      {/* Dark scrim for razor-sharp center word */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(6,7,9,0.28) 0%, rgba(6,7,9,0.68) 100%)',
        }}
      />

      {/* Center hero beat typography */}
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
        <div
          style={{
            textAlign: 'center',
            opacity: textOp,
            transform: `translateY(${textY}px)`,
          }}
        >
          <div
            style={{
              fontFamily: TOKENS.fontSans,
              fontWeight: 800,
              fontSize: 126,
              letterSpacing: '0.09em',
              color: '#FFFFFF',
              textShadow: '0 20px 60px rgba(0,0,0,0.65)',
            }}
          >
            {c.word}
          </div>
          <div
            style={{
              fontFamily: TOKENS.fontMono,
              fontSize: 18,
              letterSpacing: '0.26em',
              color: TOKENS.champagne,
              marginTop: 18,
              textTransform: 'uppercase',
            }}
          >
            {c.sub}
          </div>
        </div>
      </AbsoluteFill>

      {/* Crisp beat progress indicator pills */}
      <div
        style={{
          position: 'absolute',
          bottom: 58,
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          gap: 14,
        }}
      >
        {[0, 1, 2].map((b) => (
          <div
            key={b}
            style={{
              width: b === idx ? 54 : 18,
              height: 4,
              borderRadius: 4,
              background: b === idx ? TOKENS.champagne : 'rgba(255,255,255,0.28)',
            }}
          />
        ))}
      </div>

      <EditorialFrame chapter={`04 / EXPERIENCE · 0${idx + 1}`} />

      {/* Paparazzi-style warm white flash on every cut */}
      <Sequence from={0} durationInFrames={10}>
        <FlashCut duration={10} />
      </Sequence>
      <Sequence from={44} durationInFrames={10}>
        <FlashCut duration={10} />
      </Sequence>
      <Sequence from={88} durationInFrames={10}>
        <FlashCut duration={10} />
      </Sequence>
    </AbsoluteFill>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// SHOT 5 (642 -> 756f, 3.8s): Pearl-white studio inversion — Smart Case reveal
// ─────────────────────────────────────────────────────────────────────────────
const ShotCase: React.FC = () => {
  const frame = useCurrentFrame();

  const imgScale = interpolate(frame, [0, 114], [0.95, 1.03], { ...CLAMP, easing: EASE_OUT });
  const copyOp = interpolate(frame, [14, 34], [0, 1], CLAMP);
  const copyY = interpolate(frame, [14, 38], [22, 0], { ...CLAMP, easing: EASE_OUT });

  return (
    <AbsoluteFill style={{ backgroundColor: TOKENS.pearl, overflow: 'hidden' }}>
      {/* Clean product shot blended seamlessly onto #F5F5F7 */}
      <div
        style={{
          position: 'absolute',
          left: 110,
          top: 96,
          width: 920,
          height: 890,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Img
          src={staticFile('images/smart_case.jpg')}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            mixBlendMode: 'multiply',
            transform: `scale(${imgScale})`,
            filter: 'contrast(1.03) brightness(1.02)',
          }}
        />
      </div>

      {/* Right editorial spec block */}
      <div
        style={{
          position: 'absolute',
          left: 1090,
          right: 110,
          top: 372,
          opacity: copyOp,
          transform: `translateY(${copyY}px)`,
        }}
      >
        <div
          style={{
            display: 'inline-block',
            padding: '7px 16px',
            borderRadius: 999,
            border: '1px solid rgba(17,18,22,0.18)',
            fontFamily: TOKENS.fontMono,
            fontSize: 13,
            letterSpacing: '0.24em',
            color: 'rgba(17,18,22,0.68)',
            marginBottom: 26,
          }}
        >
          SMART CASE INCLUDED
        </div>
        <div
          style={{
            fontFamily: TOKENS.fontSans,
            fontWeight: 700,
            fontSize: 78,
            lineHeight: 1.02,
            letterSpacing: '-0.03em',
            color: TOKENS.ink,
          }}
        >
          Ultra-Low
          <br />
          Power.
        </div>
        <div
          style={{
            fontFamily: TOKENS.fontSans,
            fontSize: 27,
            lineHeight: 1.4,
            color: '#4B505A',
            marginTop: 26,
            maxWidth: 560,
          }}
        >
          Slide them in and they enter instant sleep—ready whenever you are.
        </div>
      </div>

      <EditorialFrame light chapter="05 / PORTABILITY" />
      <Sequence from={0} durationInFrames={10}>
        <FlashCut duration={10} />
      </Sequence>
    </AbsoluteFill>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// SHOT 6 (756 -> 900f, 4.8s): logo-shrink-wordmark-lockup calm outro hold
// ─────────────────────────────────────────────────────────────────────────────
const ShotOutro: React.FC = () => {
  const frame = useCurrentFrame();

  const imgScale = interpolate(frame, [0, 46], [1.14, 1.0], { ...CLAMP, easing: EASE_OUT });
  const imgOp = interpolate(frame, [0, 22], [0, 1], CLAMP);
  const titleOp = interpolate(frame, [20, 46], [0, 1], CLAMP);
  const titleY = interpolate(frame, [20, 50], [22, 0], { ...CLAMP, easing: EASE_OUT });
  const tagOp = interpolate(frame, [42, 66], [0, 1], CLAMP);
  const fadeOut = interpolate(frame, [126, 144], [1, 0], CLAMP);

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 60% 56% at 50% 34%, #1A1E26 0%, ${TOKENS.obsidian} 70%)`,
        overflow: 'hidden',
        opacity: fadeOut,
      }}
    >
      {/* Floating product mark shrinks cleanly into lockup */}
      <div
        style={{
          position: 'absolute',
          top: 96,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          opacity: imgOp,
          transform: `scale(${imgScale})`,
          filter: 'drop-shadow(0 30px 60px rgba(0,0,0,0.65))',
        }}
      >
        <Img
          src={staticFile('images/hero_cutout.png')}
          style={{ height: 440, width: 'auto' }}
        />
      </div>

      {/* Centered wordmark lockup — calm true hold from f66 to f126 */}
      <div
        style={{
          position: 'absolute',
          top: 590,
          left: 0,
          right: 0,
          textAlign: 'center',
          opacity: titleOp,
          transform: `translateY(${titleY}px)`,
        }}
      >
        <div
          style={{
            fontFamily: TOKENS.fontSans,
            fontWeight: 700,
            fontSize: 82,
            letterSpacing: '0.06em',
            color: TOKENS.silver,
          }}
        >
          AIRPODS MAX
        </div>
        <div
          style={{
            fontFamily: TOKENS.fontMono,
            fontSize: 22,
            letterSpacing: '0.36em',
            color: TOKENS.champagne,
            marginTop: 18,
          }}
        >
          HEAR SILENCE.
        </div>

        <div
          style={{
            marginTop: 40,
            display: 'inline-block',
            padding: '12px 30px',
            borderRadius: 999,
            border: '1px solid rgba(236,238,241,0.22)',
            background: 'rgba(255,255,255,0.04)',
            fontFamily: TOKENS.fontMono,
            fontSize: 15,
            letterSpacing: '0.24em',
            color: TOKENS.aluminum,
            opacity: tagOp,
          }}
        >
          SPACE GRAY · USB-C · SPATIAL AUDIO
        </div>
      </div>

      {/* Subtle open-license photo attribution */}
      <div
        style={{
          position: 'absolute',
          right: 64,
          bottom: 36,
          fontFamily: TOKENS.fontMono,
          fontSize: 12,
          letterSpacing: '0.08em',
          color: 'rgba(236,238,241,0.32)',
          opacity: tagOp,
        }}
      >
        Product photos: Wikimedia Commons (CC BY-SA) · Built with video-shotcraft & Remotion
      </div>
    </AbsoluteFill>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// MASTER TIMELINE (900f = 30.0s @ 30fps)
// ─────────────────────────────────────────────────────────────────────────────
export const AirPodsMaxPromo: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: TOKENS.obsidian }}>
      <Audio src={staticFile('audio/promo_mix.wav')} />

      <Sequence from={0} durationInFrames={132}>
        <ShotOpen />
      </Sequence>
      <Sequence from={132} durationInFrames={186}>
        <ShotCraft />
      </Sequence>
      <Sequence from={318} durationInFrames={192}>
        <ShotSpecs />
      </Sequence>
      <Sequence from={510} durationInFrames={132}>
        <ShotRhythm />
      </Sequence>
      <Sequence from={642} durationInFrames={114}>
        <ShotCase />
      </Sequence>
      <Sequence from={756} durationInFrames={144}>
        <ShotOutro />
      </Sequence>
    </AbsoluteFill>
  );
};
