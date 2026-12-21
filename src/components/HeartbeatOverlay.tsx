import React from 'react';
import {
  HEARTBEAT_HIT_WINDOW,
  HEARTBEAT_REQUIRED_HITS,
  HeartbeatBeat,
  HeartbeatSide,
} from '../engine/stealth';

export interface HeartbeatOverlayState {
  active: boolean;
  phase: number; // kept for legacy HUD pulse compatibility
  hits: number; // 0..HEARTBEAT_REQUIRED_HITS
  beats: HeartbeatBeat[]; // incoming half-hearts converging from left ('L') and right ('R')
  spotterLabel: string;
  feedback: 'none' | 'hit' | 'miss';
  timeLeftRatio: number; // 1..0 countdown urgency
}

interface HeartbeatOverlayProps {
  state: HeartbeatOverlayState;
  onInputSide: (side: HeartbeatSide) => void;
}

const HEART_LEFT_HALF_PATH =
  'M 50 86 C 46 82 10 56 10 31 C 10 15 22 6 35 6 C 43 6 48 11 50 18';
const HEART_RIGHT_HALF_PATH =
  'M 50 86 C 54 82 90 56 90 31 C 90 15 78 6 65 6 C 57 6 52 11 50 18';
const FULL_HEART_PATH =
  'M 50 86 C 46 82 10 56 10 31 C 10 15 22 6 35 6 C 43 6 48 11 50 18 C 52 11 57 6 65 6 C 78 6 90 15 90 31 C 90 56 54 82 50 86 Z';

export const HeartbeatOverlay: React.FC<HeartbeatOverlayProps> = ({ state, onInputSide }) => {
  if (!state.active) return null;

  const nextBeat = state.beats[0] ?? null;
  const activeSide: HeartbeatSide | null = nextBeat ? nextBeat.side : null;
  const inSweetSpot = nextBeat ? Math.abs(1 - nextBeat.progress) <= HEARTBEAT_HIT_WINDOW : false;
  const pulseScale = inSweetSpot ? 1.12 : 1 + Math.sin(state.phase * Math.PI * 2) * 0.05;

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.button === 2) {
      onInputSide('R');
    } else if (e.button === 0) {
      onInputSide('L');
    }
  };

  return (
    <div
      role="dialog"
      aria-label="Giữ vững nhịp tim"
      onMouseDown={handleMouseDown}
      onContextMenu={(e) => e.preventDefault()}
      className="fixed inset-0 z-50 select-none overflow-hidden cursor-pointer"
      style={{
        background:
          'radial-gradient(ellipse at 50% 62%, rgba(92,16,14,0.88) 0%, rgba(28,6,6,0.95) 54%, rgba(6,2,2,0.985) 100%)',
      }}
    >
      {/* Subtle dark crimson wood-grain vertical texture & central red streak */}
      <div
        className="absolute inset-0 pointer-events-none opacity-35"
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, rgba(16,4,4,0.65) 0px, rgba(16,4,4,0.65) 11px, rgba(96,18,16,0.16) 12px, rgba(32,7,7,0.4) 24px)',
        }}
      />
      <div
        className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-5 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(180,28,22,0) 0%, rgba(196,34,26,0.48) 38%, rgba(220,42,30,0.62) 72%, rgba(180,28,22,0.12) 100%)',
        }}
      />

      {/* Minimal top status bar */}
      <div className="relative z-10 flex items-center justify-between px-5 pt-4 text-[#EAE2D0]">
        <div className="text-xs sm:text-sm font-display tracking-wide text-[#F3E2C3]/90">
          {state.spotterLabel} · <span className="text-[#E0685A]">Thất bại sẽ bắt đầu lại từ đầu</span>
        </div>
        <div className="flex items-center gap-1.5 font-mono-tabular text-xs font-bold text-[#F5E0A3]">
          {Array.from({ length: HEARTBEAT_REQUIRED_HITS }).map((_, i) => (
            <span
              key={i}
              className={`w-3 h-3 rounded-full border ${
                i < state.hits
                  ? 'bg-[#F5E0A3] border-[#FFF7DE] shadow-[0_0_8px_#F5E0A3]'
                  : 'bg-[#1D0B0A] border-[#F5E0A3]/45'
              }`}
            />
          ))}
          <span className="ml-1">
            {state.hits}/{HEARTBEAT_REQUIRED_HITS}
          </span>
        </div>
      </div>

      {/* Central stack matching reference layout */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pt-10 pointer-events-none">
        {/* Top translucent beating heart */}
        <svg
          viewBox="0 0 100 92"
          className="w-20 h-20 sm:w-24 sm:h-24 mb-5 drop-shadow-[0_0_22px_rgba(220,80,70,0.45)] transition-transform duration-100"
          style={{ transform: `scale(${pulseScale})` }}
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="topHeartGrad" cx="50%" cy="40%" r="58%">
              <stop offset="0%" stopColor="rgba(230,224,220,0.68)" />
              <stop offset="65%" stopColor="rgba(190,120,115,0.28)" />
              <stop offset="100%" stopColor="rgba(255,235,230,0.08)" />
            </radialGradient>
          </defs>
          <path
            d={FULL_HEART_PATH}
            fill="url(#topHeartGrad)"
            stroke="rgba(245,235,230,0.58)"
            strokeWidth="3.2"
          />
        </svg>

        {/* Clean pale blue-white mouse icon */}
        <svg
          viewBox="0 0 72 104"
          className="w-16 h-24 sm:w-[74px] sm:h-[106px] mb-2 drop-shadow-[0_0_12px_rgba(205,222,235,0.42)]"
          aria-hidden="true"
        >
          {/* Left button fill highlight */}
          {activeSide === 'L' && (
            <path
              d="M 36 8 L 36 46 L 10 46 L 10 34 C 10 18 21 8 36 8 Z"
              fill={inSweetSpot ? 'rgba(245,224,163,0.72)' : 'rgba(200,220,235,0.34)'}
            />
          )}
          {/* Right button fill highlight */}
          {activeSide === 'R' && (
            <path
              d="M 36 8 L 36 46 L 62 46 L 62 34 C 62 18 51 8 36 8 Z"
              fill={inSweetSpot ? 'rgba(245,224,163,0.72)' : 'rgba(200,220,235,0.34)'}
            />
          )}
          {/* Outer body */}
          <rect
            x="9"
            y="7"
            width="54"
            height="90"
            rx="27"
            fill="none"
            stroke="#C7DAE8"
            strokeWidth="6"
          />
          {/* Button divider */}
          <line x1="36" y1="7" x2="36" y2="48" stroke="#C7DAE8" strokeWidth="5.5" />
          <path d="M 9 44 Q 36 53 63 44" fill="none" stroke="#C7DAE8" strokeWidth="5.5" />
        </svg>

        {/* OR Q/E prompt directly below mouse icon */}
        <div className="font-mono-tabular text-xl sm:text-2xl font-bold tracking-[0.14em] text-[#E5ECF2] drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] mb-4">
          OR Q/E
        </div>

        {/* Bottom glowing golden-cream convergence track */}
        <div className="relative w-full max-w-3xl h-36 sm:h-40 flex items-center justify-center">
          {/* Center Target Heart */}
          <svg
            viewBox="0 0 100 92"
            className="relative z-10 w-28 h-28 sm:w-32 sm:h-32 transition-transform duration-75"
            style={{
              transform: `scale(${inSweetSpot ? 1.1 : state.feedback === 'hit' ? 1.18 : 1})`,
              filter: inSweetSpot
                ? 'drop-shadow(0 0 24px rgba(255,232,160,0.92))'
                : state.feedback === 'miss'
                ? 'drop-shadow(0 0 24px rgba(220,52,42,0.95))'
                : 'drop-shadow(0 0 18px rgba(235,204,132,0.68))',
            }}
            aria-hidden="true"
          >
            <defs>
              <radialGradient id="centerGoldHeart" cx="50%" cy="46%" r="54%">
                <stop offset="0%" stopColor="rgba(54,32,20,0.72)" />
                <stop offset="56%" stopColor="rgba(168,136,84,0.68)" />
                <stop offset="86%" stopColor="rgba(244,225,168,0.95)" />
                <stop offset="100%" stopColor="rgba(255,246,216,1)" />
              </radialGradient>
            </defs>
            <path
              d={FULL_HEART_PATH}
              fill="url(#centerGoldHeart)"
              stroke={state.feedback === 'miss' ? '#E05246' : '#FFF4CF'}
              strokeWidth="4.2"
            />
          </svg>

          {/* Converging Golden-Cream Half-Heart Crescents */}
          {state.beats.map((beat) => {
            const clampedP = Math.max(0, Math.min(1.22, beat.progress));
            // Map progress 0 -> outer offset (260px), 1 -> center (0px)
            const distPx = (1 - clampedP) * 260;
            const translateX = beat.side === 'L' ? -distPx : distPx;
            const opacity = clampedP < 0.05 ? clampedP / 0.05 : clampedP > 1.08 ? Math.max(0, 1 - (clampedP - 1.08) / 0.14) : 1;
            const nearCenter = Math.abs(1 - clampedP) <= HEARTBEAT_HIT_WINDOW;

            return (
              <svg
                key={beat.id}
                viewBox="0 0 100 92"
                className="absolute w-28 h-28 sm:w-32 sm:h-32 pointer-events-none"
                style={{
                  transform: `translateX(${translateX}px) scale(${nearCenter ? 1.06 : 0.96})`,
                  opacity,
                  filter: nearCenter
                    ? 'drop-shadow(0 0 18px rgba(255,240,180,0.98))'
                    : 'drop-shadow(0 0 10px rgba(235,204,132,0.75))',
                }}
                aria-hidden="true"
              >
                <path
                  d={beat.side === 'L' ? HEART_LEFT_HALF_PATH : HEART_RIGHT_HALF_PATH}
                  fill="none"
                  stroke="#FFF1C2"
                  strokeWidth="6.5"
                  strokeLinecap="round"
                />
              </svg>
            );
          })}
        </div>

        {/* Subtle key reminder labels */}
        <div className="mt-2 flex items-center gap-16 text-xs font-mono-tabular tracking-widest uppercase text-[#F5E0A3]/75">
          <span className={activeSide === 'L' ? 'text-[#FFF4CF] font-bold' : ''}>
            [Q / Chuột trái]
          </span>
          <span className={activeSide === 'R' ? 'text-[#FFF4CF] font-bold' : ''}>
            [E / Chuột phải]
          </span>
        </div>
      </div>

      {/* Bottom urgency hairline bar */}
      <div className="absolute inset-x-0 bottom-0 h-1.5 bg-[#1B0807]">
        <div
          className="h-full bg-[#D94A38] transition-[width] duration-75"
          style={{ width: `${Math.max(0, Math.min(100, state.timeLeftRatio * 100))}%` }}
        />
      </div>

      {/* Touch hit zones for mobile players */}
      <div className="sm:hidden fixed inset-0 z-20 flex">
        <button
          type="button"
          aria-label="Nhịp trái"
          onTouchStart={(e) => {
            e.preventDefault();
            onInputSide('L');
          }}
          className="w-1/2 h-full bg-transparent"
        />
        <button
          type="button"
          aria-label="Nhịp phải"
          onTouchStart={(e) => {
            e.preventDefault();
            onInputSide('R');
          }}
          className="w-1/2 h-full bg-transparent"
        />
      </div>
    </div>
  );
};
