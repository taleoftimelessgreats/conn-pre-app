import type { CSSProperties, ReactNode } from 'react';
import './character.css';

export type Pose = 'stand' | 'laptop' | 'phone' | 'celebrate' | 'sad' | 'wave' | 'point' | 'think';
export type Mood = 'happy' | 'neutral' | 'sad' | 'surprised' | 'determined' | 'grin';
export type Hair = 'short' | 'side' | 'long' | 'curly';

export interface Look {
  skin: string;
  skinShade: string;
  hair: string;
  hairStyle: Hair;
  shirt: string;
  shirtShade: string;
  pants: string;
  shoes: string;
  glasses?: boolean;
}

export interface CharacterProps {
  look: Look;
  pose?: Pose;
  mood?: Mood;
  /** rendered height in canvas px (the drawing is 200 x 480) */
  height?: number;
  cap?: boolean;
  capToss?: boolean;
  flip?: boolean;
  /** shows a little buzzing phone notification glow (pose: phone) */
  buzz?: boolean;
  style?: CSSProperties;
}

/** [shoulder°, elbow°] for left and right arms. Positive = clockwise on screen. */
const ARMS: Record<Pose, { l: [number, number]; r: [number, number] }> = {
  stand: { l: [8, -4], r: [-8, 4] },
  laptop: { l: [14, -88], r: [-14, 88] },
  phone: { l: [8, -4], r: [-6, 146] },
  celebrate: { l: [158, -24], r: [-158, 24] },
  sad: { l: [3, 0], r: [-3, 0] },
  wave: { l: [8, -4], r: [-152, 26] },
  point: { l: [8, -4], r: [-92, -6] },
  think: { l: [16, -96], r: [-14, 150] },
};

const T = 'transform 0.9s cubic-bezier(0.16, 1, 0.3, 1)';

function rot(deg: number, ox: number, oy: number): CSSProperties {
  return { transform: `rotate(${deg}deg)`, transformOrigin: `${ox}px ${oy}px`, transformBox: 'view-box', transition: T };
}

function Arm({ side, angles, look, children }: { side: 'l' | 'r'; angles: [number, number]; look: Look; children?: ReactNode }) {
  const sx = side === 'l' ? 52 : 148;
  return (
    <g style={rot(angles[0], sx, 132)}>
      <rect x={sx - 13} y={124} width={26} height={80} rx={13} fill={look.shirt} />
      <rect x={sx - 13} y={124} width={8} height={78} rx={4} fill={look.shirtShade} opacity={side === 'l' ? 0.9 : 0} />
      <g style={rot(angles[1], sx, 196)}>
        <rect x={sx - 11} y={190} width={22} height={70} rx={11} fill={look.skin} />
        <rect x={sx - 11} y={190} width={22} height={26} rx={11} fill={look.shirt} />
        <circle cx={sx} cy={266} r={13} fill={look.skin} />
        {children}
      </g>
    </g>
  );
}

function HairShape({ look }: { look: Look }) {
  switch (look.hairStyle) {
    case 'side':
      return (
        <>
          <path d="M60 66 C58 30 82 18 104 20 C128 22 144 36 142 66 C134 52 122 44 104 44 C90 44 78 40 70 34 C66 44 64 54 60 66 Z" fill={look.hair} />
          <path d="M70 34 C86 50 110 50 132 40" stroke={look.hair} strokeWidth={8} strokeLinecap="round" fill="none" />
        </>
      );
    case 'long':
      return (
        <>
          <path d="M58 70 C54 26 84 16 102 16 C126 16 148 32 144 74 L146 132 C138 116 136 96 136 74 C128 54 114 46 100 46 C84 46 72 56 66 74 C66 98 62 118 54 132 Z" fill={look.hair} />
          <ellipse cx={100} cy={24} rx={18} ry={12} fill={look.hair} />
        </>
      );
    case 'curly':
      return (
        <g fill={look.hair}>
          {[
            [70, 46, 14],
            [84, 32, 15],
            [102, 27, 16],
            [120, 32, 15],
            [134, 46, 14],
            [64, 62, 11],
            [138, 62, 11],
            [92, 42, 12],
            [112, 42, 12],
          ].map(([cx, cy, r], i) => (
            <circle key={i} cx={cx} cy={cy} r={r} />
          ))}
        </g>
      );
    default:
      return (
        <path d="M60 70 C56 34 80 18 102 18 C128 18 146 34 142 70 C138 58 134 50 126 46 C112 52 90 52 74 44 C68 50 64 58 60 70 Z" fill={look.hair} />
      );
  }
}

function Face({ mood }: { mood: Mood }) {
  const brows: Record<Mood, string> = {
    happy: 'M78 64 Q86 59 94 63 M106 63 Q114 59 122 64',
    grin: 'M78 63 Q86 57 94 62 M106 62 Q114 57 122 63',
    neutral: 'M78 64 L94 63 M106 63 L122 64',
    determined: 'M78 62 Q86 60 94 64 M106 64 Q114 60 122 62',
    sad: 'M78 66 L94 61 M106 61 L122 66',
    surprised: 'M78 58 Q86 53 94 57 M106 57 Q114 53 122 58',
  };
  const mouths: Record<Mood, JSX.Element> = {
    happy: <path d="M88 96 Q100 106 112 96" stroke="#2a1a14" strokeWidth={3.5} strokeLinecap="round" fill="none" />,
    grin: <path d="M86 94 Q100 112 114 94 Z" fill="#2a1a14" />,
    neutral: <path d="M90 99 L110 99" stroke="#2a1a14" strokeWidth={3.5} strokeLinecap="round" />,
    determined: <path d="M89 98 Q100 103 111 98" stroke="#2a1a14" strokeWidth={3.5} strokeLinecap="round" fill="none" />,
    sad: <path d="M88 103 Q100 93 112 103" stroke="#2a1a14" strokeWidth={3.5} strokeLinecap="round" fill="none" />,
    surprised: <ellipse cx={100} cy={100} rx={6} ry={8} fill="#2a1a14" />,
  };
  return (
    <g>
      <path d={brows[mood]} stroke="#1c1310" strokeWidth={3.5} strokeLinecap="round" fill="none" style={{ transition: 'd 0.4s' }} />
      <g className="char-eyes">
        <ellipse cx={86} cy={76} rx={4.5} ry={5.5} fill="#1c1310" />
        <ellipse cx={114} cy={76} rx={4.5} ry={5.5} fill="#1c1310" />
      </g>
      {mood === 'sad' && <path d="M120 84 q3 6 0 9 q-3 -3 0 -9" fill="#8ab4cc" className="char-tear" />}
      {mouths[mood]}
    </g>
  );
}

export function Character({ look, pose = 'stand', mood = 'happy', height = 480, cap, capToss, flip, buzz, style }: CharacterProps) {
  const arms = ARMS[pose];
  const width = (height * 200) / 480;
  const slump = pose === 'sad';
  return (
    <div style={{ width, height, ...style }}>
      <svg
        viewBox="0 0 200 480"
        width={width}
        height={height}
        style={{ overflow: 'visible', transform: flip ? 'scaleX(-1)' : undefined, display: 'block' }}
        aria-hidden
      >
        <ellipse cx={100} cy={466} rx={70} ry={10} fill="#000" opacity={0.28} />
        <g className="char-breathe">
          {/* legs */}
          <rect x={64} y={258} width={32} height={190} rx={14} fill={look.pants} />
          <rect x={104} y={258} width={32} height={190} rx={14} fill={look.pants} />
          <rect x={104} y={258} width={10} height={186} rx={5} fill="#000" opacity={0.12} />
          <path d="M56 452 Q58 440 80 440 L98 440 L98 458 L60 458 Q54 458 56 452 Z" fill={look.shoes} />
          <path d="M144 452 Q142 440 120 440 L102 440 L102 458 L140 458 Q146 458 144 452 Z" fill={look.shoes} />

          {/* back arm sits behind the torso when holding things */}
          <Arm side="l" angles={arms.l} look={look} />

          {/* torso */}
          <path d="M50 140 Q52 118 76 116 L124 116 Q148 118 150 140 L148 272 Q100 284 52 272 Z" fill={look.shirt} />
          <path d="M50 140 Q52 118 76 116 L84 116 L76 276 Q62 276 52 272 Z" fill={look.shirtShade} opacity={0.75} />
          <path d="M86 116 L100 134 L114 116" fill="none" stroke={look.shirtShade} strokeWidth={5} strokeLinejoin="round" />

          {/* head */}
          <g
            style={{
              transform: slump ? 'translateY(8px) rotate(6deg)' : 'none',
              transformOrigin: '100px 118px',
              transformBox: 'view-box',
              transition: T,
            }}
          >
            <rect x={90} y={96} width={20} height={26} rx={6} fill={look.skinShade} />
            <ellipse cx={62} cy={80} rx={7} ry={10} fill={look.skinShade} />
            <ellipse cx={138} cy={80} rx={7} ry={10} fill={look.skinShade} />
            <ellipse cx={100} cy={72} rx={38} ry={44} fill={look.skin} />
            <HairShape look={look} />
            <Face mood={mood} />
            {look.glasses && (
              <g fill="none" stroke="#141414" strokeWidth={3}>
                <circle cx={86} cy={77} r={11} />
                <circle cx={114} cy={77} r={11} />
                <path d="M97 77 L103 77" />
              </g>
            )}
            {cap && (
              <g className={capToss ? 'char-cap-toss' : undefined}>
                <path d="M54 34 L100 14 L146 34 L100 54 Z" fill="#111" />
                <rect x={76} y={34} width={48} height={18} rx={4} fill="#111" />
                <path d="M146 34 L148 64" stroke="#0dcf76" strokeWidth={3} />
                <circle cx={148} cy={66} r={4} fill="#0dcf76" />
              </g>
            )}
          </g>

          {/* front arm + held props */}
          <Arm side="r" angles={arms.r} look={look}>
            {pose === 'phone' && (
              // counter-rotate so the phone stays upright in the hand
              <g style={rot(-(arms.r[0] + arms.r[1]), 148, 266)}>
                <rect x={134} y={250} width={30} height={50} rx={6} fill="#0b0b0b" stroke="#2a2a2a" strokeWidth={2} />
                <rect x={137} y={254} width={24} height={40} rx={3} fill={buzz ? '#0dcf76' : '#1d2a24'} className={buzz ? 'char-buzz' : undefined} />
              </g>
            )}
          </Arm>

          {pose === 'laptop' && (
            <g className="char-laptop">
              <rect x={56} y={168} width={88} height={60} rx={6} fill="#cfd6d1" />
              <rect x={56} y={168} width={88} height={60} rx={6} fill="none" stroke="#9aa59e" strokeWidth={2} />
              <circle cx={100} cy={198} r={7} fill="#0dcf76" opacity={0.9} />
              <rect x={50} y={226} width={100} height={8} rx={3} fill="#9aa59e" />
            </g>
          )}
        </g>
      </svg>
    </div>
  );
}

/* ---------------- cast looks ---------------- */

export const ARJUN: Look = {
  skin: '#c58a62',
  skinShade: '#a9704c',
  hair: '#17120f',
  hairStyle: 'short',
  shirt: '#0dcf76',
  shirtShade: '#0b9c5a',
  pants: '#27303a',
  shoes: '#121212',
};

export const KIRAN: Look = {
  skin: '#9a6440',
  skinShade: '#7f5032',
  hair: '#0f0c0a',
  hairStyle: 'side',
  shirt: '#8ab4cc',
  shirtShade: '#6b93ab',
  pants: '#2c2c30',
  shoes: '#f1f5ef',
};

export const SNEHA: Look = {
  skin: '#d39b75',
  skinShade: '#b67e59',
  hair: '#1d1310',
  hairStyle: 'long',
  shirt: '#f2b544',
  shirtShade: '#cf9530',
  pants: '#27303a',
  shoes: '#121212',
};

export const VIKRAM: Look = {
  skin: '#b07650',
  skinShade: '#925e3d',
  hair: '#141414',
  hairStyle: 'curly',
  shirt: '#e7eee8',
  shirtShade: '#bec8c0',
  pants: '#3a4148',
  shoes: '#121212',
  glasses: true,
};
