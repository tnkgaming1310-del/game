import React, { useEffect, useRef, useState } from 'react';
import { Pause, SkipForward } from 'lucide-react';
import {
  GameStateSnapshot,
  MoveStance,
  ObjectiveEntry,
  Point,
  RoomDef,
  SettingsState,
} from '../types/game';
import { ActivePromptTarget } from './CanvasStage';
import { roomNeedsNoiseMeter } from '../engine/stealth';
import { soundEngine } from '../audio/soundEngine';

interface HudOverlayProps {
  room: RoomDef;
  gameState: GameStateSnapshot;
  settings: SettingsState;
  objectives: ObjectiveEntry[];
  nearbyTarget: ActivePromptTarget | null;
  ambientToast: string | null;
  holdingBreath: boolean;
  silentHide?: boolean;
  breathStamina: number;
  noiseLevel?: number;
  detectionProgress?: number; // 0..1 (fills over 0.5s before heartbeat check)
  moveStance?: MoveStance;
  pastingLabel: string | null;
  pastingProgress: number; // 0..1
  encounterOpen: boolean;
  minimapCanvasRef?: React.RefObject<HTMLCanvasElement | null>;
  onTriggerInteract: (target: ActivePromptTarget) => void;
  onOpenPause: () => void;
  onSkipMap: () => void;
  onJoystickChange: (vec: Point) => void;
  onTouchBreathChange: (held: boolean) => void;
}

export const HudOverlay: React.FC<HudOverlayProps> = ({
  room,
  gameState,
  settings,
  objectives,
  nearbyTarget,
  ambientToast,
  holdingBreath,
  silentHide = false,
  breathStamina,
  noiseLevel = 0,
  detectionProgress = 0,
  moveStance = 'walk',
  pastingLabel,
  pastingProgress,
  encounterOpen,
  minimapCanvasRef,
  onTriggerInteract,
  onOpenPause,
  onSkipMap,
  onJoystickChange,
  onTouchBreathChange,
}) => {
  const joyRef = useRef<HTMLDivElement | null>(null);
  const [knobOffset, setKnobOffset] = useState<Point>({ x: 0, y: 0 });
  const [isMobileViewport, setIsMobileViewport] = useState(
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  // Track completed objectives so they animate strikethrough -> fade out -> disappear
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const [fadingIds, setFadingIds] = useState<string[]>([]);
  const seenCompletedRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    setDismissedIds([]);
    setFadingIds([]);
    seenCompletedRef.current = new Set();
  }, [room.id]);

  useEffect(() => {
    const timers: number[] = [];
    for (const obj of objectives) {
      if (obj.completed && !seenCompletedRef.current.has(obj.id)) {
        seenCompletedRef.current.add(obj.id);
        setFadingIds((prev) => (prev.includes(obj.id) ? prev : [...prev, obj.id]));
        const t = window.setTimeout(() => {
          setDismissedIds((prev) => (prev.includes(obj.id) ? prev : [...prev, obj.id]));
          setFadingIds((prev) => prev.filter((id) => id !== obj.id));
        }, 1450);
        timers.push(t);
      }
    }
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [objectives]);

  const visibleObjectives = objectives.filter(
    (o) => !dismissedIds.includes(o.id) && (!o.completed || fadingIds.includes(o.id))
  );

  useEffect(() => {
    const onResize = () => setIsMobileViewport(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const showTouch = settings.touchControlsEnabled || isMobileViewport;

  const handleJoyMove = (clientX: number, clientY: number) => {
    if (!joyRef.current) return;
    const rect = joyRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.38;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const d = Math.hypot(dx, dy);
    if (d > maxR) {
      dx = (dx / d) * maxR;
      dy = (dy / d) * maxR;
    }
    setKnobOffset({ x: dx, y: dy });
    onJoystickChange({ x: dx / maxR, y: dy / maxR });
  };

  const resetJoy = () => {
    setKnobOffset({ x: 0, y: 0 });
    onJoystickChange({ x: 0, y: 0 });
  };

  return (
    <div className="fixed inset-0 z-20 pointer-events-none select-none">
      {/* Subtle crimson edge flash while being illuminated by guard flashlight */}
      {detectionProgress > 0.04 && !encounterOpen && (
        <div
          className="fixed inset-0 pointer-events-none transition-opacity duration-75"
          style={{
            boxShadow: `inset 0 0 ${Math.round(35 + detectionProgress * 75)}px rgba(214, 52, 42, ${(detectionProgress * 0.65).toFixed(2)})`,
          }}
        />
      )}

      {/* Top HUD Bar */}
      <div className="absolute top-3 inset-x-3 sm:top-5 sm:inset-x-5 flex flex-col gap-2">
        <div className="flex items-start justify-between gap-2 sm:gap-4">
          {/* Top-Left Location & Chapter Stamp */}
          <div className="min-w-0 flex-1 sm:max-w-sm bg-[#0B0A09]/88 border border-[#EAE2D0]/25 px-3 py-2 sm:px-3.5 sm:py-2.5">
            <div className="text-[10px] sm:text-[11px] font-mono-tabular uppercase tracking-wider text-[#D49B42] leading-tight">
              Chương {room.chapter} · {room.dateLabel}
              {gameState.freeRoamMode && (
                <span className="text-[#7BB875]"> · Dạo Phố Tự Do</span>
              )}
            </div>
            <div className="font-display font-bold text-xs sm:text-base text-[#EAE2D0] leading-tight mt-0.5 sm:truncate">
              {room.title}
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs font-mono-tabular text-[#9E9382]">
              {gameState.flags.tookLeafletsCh1 && (
                <span>Truyền đơn: {gameState.leafletsRemaining} tờ</span>
              )}
              <span className={gameState.caughtCount >= 2 ? 'text-[#D6342A] font-semibold' : ''}>
                Lộ bóng: {gameState.caughtCount}/3
              </span>
            </div>
          </div>

          {/* Top-Right Compact Controls (Lộ trình / Ký ức / Túi vải tucked cleanly inside Pause Menu) */}
          <div className="flex flex-col items-end gap-2.5 shrink-0 sm:max-w-[420px]">
            <div className="flex items-center gap-1.5 pointer-events-auto">
              <button
                type="button"
                tabIndex={-1}
                aria-label="Qua map sau và hoàn thành nhiệm vụ map hiện tại"
                title="Qua map sau (hoàn thành luôn nhiệm vụ map này)"
                onClick={(e) => {
                  e.currentTarget.blur();
                  soundEngine.playUiClick();
                  onSkipMap();
                }}
                className="hidden sm:flex items-center justify-center gap-1.5 px-2.5 py-2 bg-[#0B0A09]/90 border border-[#E8C547]/60 text-xs text-[#E8C547] hover:bg-[#D49B42] hover:text-[#0B0A09] transition-colors shrink-0"
              >
                <SkipForward className="w-3.5 h-3.5 shrink-0" />
                <span className="whitespace-nowrap">Qua map</span>
              </button>

              <button
                type="button"
                tabIndex={-1}
                aria-label="Tạm dừng (Esc)"
                title="Tạm dừng [Esc] — Lộ trình, Ký ức, Túi vải"
                onClick={(e) => {
                  e.currentTarget.blur();
                  soundEngine.playUiClick();
                  onOpenPause();
                }}
                className="flex items-center justify-center gap-1.5 min-w-[38px] min-h-[38px] sm:min-w-0 sm:min-h-0 px-2.5 py-2 bg-[#0B0A09]/90 border border-[#EAE2D0]/35 text-xs text-[#EAE2D0] hover:border-[#D49B42] shrink-0"
              >
                <Pause className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-[#EAE2D0] shrink-0" />
                <span className="hidden sm:inline whitespace-nowrap">Tạm dừng [Esc]</span>
              </button>
            </div>

            {/* Desktop Objective List (completed items strike through & collapse away) */}
            {visibleObjectives.length > 0 && !encounterOpen && (
              <div className="hidden sm:block bg-[#0B0A09]/85 border border-[#EAE2D0]/20 px-3.5 py-2 w-full">
                <div className="text-[10px] font-mono-tabular uppercase tracking-wider text-[#9E9382] mb-1">
                  Nhiệm vụ
                </div>
                <ul className="space-y-1 text-xs">
                  {visibleObjectives.map((obj) => {
                    const isCompleting = obj.completed && fadingIds.includes(obj.id);
                    return (
                      <li
                        key={obj.id}
                        className={`relative flex items-start justify-between gap-2 transition-all ${
                          isCompleting ? 'objective-fade-out text-[#9E9382]' : 'text-[#EAE2D0]'
                        }`}
                      >
                        <span className="relative inline-block">
                          {obj.mandatory && !obj.completed && (
                            <span className="inline-block px-1 mr-1.5 border border-[#D49B42]/65 text-[9px] font-mono-tabular uppercase text-[#E8C547]">
                              Bắt buộc
                            </span>
                          )}
                          {obj.label}
                          {isCompleting && (
                            <span className="objective-strike-line absolute left-0 right-0 top-1/2 h-[1.5px] bg-[#E8C547]" />
                          )}
                        </span>
                        <span className="font-mono-tabular shrink-0 text-[#D49B42]">
                          {isCompleting ? '✓' : obj.progressText || ''}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Objective Strip */}
        {visibleObjectives.length > 0 && !encounterOpen && (
          <div className="sm:hidden bg-[#0B0A09]/88 border border-[#EAE2D0]/20 px-3 py-1.5 w-full">
            <ul className="space-y-1 text-xs">
              {visibleObjectives.map((obj) => {
                const isCompleting = obj.completed && fadingIds.includes(obj.id);
                return (
                  <li
                    key={obj.id}
                    className={`relative flex items-start justify-between gap-2 ${
                      isCompleting ? 'objective-fade-out text-[#9E9382]' : 'text-[#EAE2D0]'
                    }`}
                  >
                    <span className="relative leading-snug">
                      {obj.mandatory && !obj.completed && (
                        <span className="inline-block px-1 mr-1.5 border border-[#D49B42]/65 text-[9px] font-mono-tabular uppercase text-[#E8C547]">
                          Bắt buộc
                        </span>
                      )}
                      {obj.label}
                      {isCompleting && (
                        <span className="objective-strike-line absolute left-0 right-0 top-1/2 h-[1.5px] bg-[#E8C547]" />
                      )}
                    </span>
                    <span className="font-mono-tabular shrink-0 text-[#D49B42]">
                      {isCompleting ? '✓' : obj.progressText || ''}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>

      {/* Circular Fog-of-War Minimap (desktop bottom-right) */}
      {!encounterOpen && !showTouch && (
        <div className="absolute bottom-4 right-4 hidden sm:flex flex-col items-center pointer-events-none">
          <div className="relative w-[124px] h-[124px] rounded-full border-2 border-[#D49B42]/55 bg-[#060505] shadow-[0_6px_22px_rgba(0,0,0,0.85)] overflow-hidden">
            <canvas
              ref={minimapCanvasRef}
              width={124}
              height={124}
              className="w-full h-full block"
              aria-label="Bản đồ nhỏ"
            />
            <span className="absolute top-1 left-1/2 -translate-x-1/2 text-[9px] font-mono-tabular text-[#E8C547]/90">B</span>
            <span className="absolute bottom-1 left-1/2 -translate-x-1/2 text-[9px] font-mono-tabular text-[#9E9382]/80">N</span>
            <span className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[9px] font-mono-tabular text-[#9E9382]/80">Đ</span>
            <span className="absolute left-1.5 top-1/2 -translate-y-1/2 text-[9px] font-mono-tabular text-[#9E9382]/80">T</span>
          </div>
        </div>
      )}

      {/* Stance & Acoustic Noise Meter Indicator (only on rooms with guards) */}
      {!encounterOpen && roomNeedsNoiseMeter(room) && (
        <div className="absolute bottom-4 left-4 hidden sm:flex items-center gap-2.5 bg-[#0B0A09]/88 border border-[#EAE2D0]/20 px-3 py-1.5 text-xs font-mono-tabular">
          {silentHide ? (
            <span className="text-[#7AA874] font-semibold">Im lặng [Q] · Đèn lính không thấy</span>
          ) : (
            <span
              className={
                moveStance === 'sprint'
                  ? 'text-[#E8C547] font-semibold'
                  : moveStance === 'sneak'
                  ? 'text-[#7AA874] font-semibold'
                  : 'text-[#EAE2D0]/85'
              }
            >
              {moveStance === 'sprint'
                ? 'Chạy [Shift]'
                : moveStance === 'sneak'
                ? 'Rón rén [Ctrl]'
                : 'Đi bộ · [Q] Im lặng'}
            </span>
          )}
          <span className="text-[#EAE2D0]/25">|</span>
          <span
            className={
              noiseLevel >= 68
                ? 'text-[#D6342A] font-bold animate-pulse'
                : noiseLevel >= 40
                ? 'text-[#E8C547]'
                : 'text-[#7AA874]'
            }
          >
            {Math.round(noiseLevel)}%
          </span>
          <div className="relative w-20 h-2 bg-[#1F1C18] border border-[#EAE2D0]/15 overflow-hidden">
            <div
              className={`h-full transition-all duration-100 ${
                noiseLevel >= 68
                  ? 'bg-[#D6342A]'
                  : noiseLevel >= 40
                  ? 'bg-[#E8C547]'
                  : 'bg-[#7AA874]'
              }`}
              style={{ width: `${Math.min(100, Math.round(noiseLevel))}%` }}
            />
            <div
              className="absolute inset-y-0 w-[2px] bg-[#EAE2D0]/80"
              style={{ left: '68%' }}
              title="Ngưỡng lính nghe thấy (68%)"
            />
          </div>
          {detectionProgress > 0.02 && (
            <span className="text-[#D6342A] font-bold">
              · Bị soi {Math.round(detectionProgress * 100)}%
            </span>
          )}
          {room.isNight && holdingBreath && !silentHide && (
            <span className="text-[#E8C547] font-semibold">
              · Nín thở ({Math.round(breathStamina * 100)}%)
            </span>
          )}
        </div>
      )}

      {/* Ambient Notification / Hazard Whisper */}
      {ambientToast && !encounterOpen && (
        <div className="absolute max-sm:top-36 sm:bottom-20 left-1/2 -translate-x-1/2 bg-[#0B0A09]/92 border border-[#D49B42]/60 px-4 py-2 text-xs sm:text-sm text-[#EAE2D0] text-center max-w-[calc(100vw-24px)] sm:max-w-md shadow-lg">
          {ambientToast}
        </div>
      )}

      {/* Pasting Poster Progress Bar */}
      {pastingLabel && !encounterOpen && (
        <div
          className={`absolute left-1/2 -translate-x-1/2 bg-[#0B0A09]/95 border border-[#D49B42] px-5 py-3 w-72 text-center ${
            showTouch ? 'bottom-40' : 'bottom-24'
          }`}
        >
          <div className="text-xs text-[#EAE2D0] mb-2">{pastingLabel}</div>
          <div className="w-full h-2 bg-[#1F1C18]">
            <div
              className="h-full bg-[#B8251E] transition-all duration-75"
              style={{ width: `${Math.round(pastingProgress * 100)}%` }}
            />
          </div>
        </div>
      )}

      {/* Nearby Interaction Action Prompt */}
      {nearbyTarget && !encounterOpen && !pastingLabel && (
        <div
          className={`absolute left-1/2 -translate-x-1/2 pointer-events-auto max-w-[calc(100vw-24px)] ${
            showTouch ? 'bottom-40' : 'bottom-6'
          }`}
        >
          <button
            type="button"
            onClick={() => onTriggerInteract(nearbyTarget)}
            className="px-3.5 sm:px-4 py-2.5 bg-[#0B0A09]/95 border border-[#D49B42] text-xs sm:text-sm text-[#EAE2D0] hover:bg-[#B8251E] transition-colors shadow-lg flex items-center max-w-full"
          >
            <span className="font-mono-tabular text-[#D49B42] mr-2 shrink-0">
              {showTouch ? '[Chạm]' : '[Click / Z]'}
            </span>
            <span className="truncate">{nearbyTarget.label}</span>
          </button>
        </div>
      )}

      {/* Virtual Joystick & Touch Buttons */}
      {showTouch && !encounterOpen && (
        <>
          <div
            ref={joyRef}
            style={{
              opacity: settings.joystickOpacity,
              transform: `scale(${settings.joystickSize})`,
              left: settings.leftHanded ? 'auto' : '16px',
              right: settings.leftHanded ? '16px' : 'auto',
            }}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              handleJoyMove(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (e.buttons > 0) handleJoyMove(e.clientX, e.clientY);
            }}
            onPointerUp={resetJoy}
            onPointerCancel={resetJoy}
            className="absolute bottom-6 w-28 h-28 rounded-full border-2 border-[#EAE2D0]/40 bg-[#0B0A09]/60 pointer-events-auto touch-none flex items-center justify-center"
          >
            <div
              style={{ transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)` }}
              className="w-11 h-11 rounded-full bg-[#B8251E]/80 border border-[#EAE2D0]"
            />
          </div>

          <div
            style={{
              opacity: settings.joystickOpacity,
              right: settings.leftHanded ? 'auto' : '16px',
              left: settings.leftHanded ? '16px' : 'auto',
            }}
            className="absolute bottom-6 flex flex-col gap-2.5 pointer-events-auto"
          >
            {room.isNight && room.guards.length > 0 && (
              <button
                type="button"
                onPointerDown={() => onTouchBreathChange(true)}
                onPointerUp={() => onTouchBreathChange(false)}
                onPointerLeave={() => onTouchBreathChange(false)}
                className={`min-h-[44px] px-4 py-2.5 text-xs font-semibold border ${
                  holdingBreath
                    ? 'bg-[#B8251E] border-[#EAE2D0] text-[#EAE2D0]'
                    : 'bg-[#0B0A09]/85 border-[#EAE2D0]/50 text-[#EAE2D0]'
                }`}
              >
                Im lặng
              </button>
            )}
            <button
              type="button"
              disabled={!nearbyTarget}
              onClick={() => nearbyTarget && onTriggerInteract(nearbyTarget)}
              className="min-h-[46px] min-w-[76px] px-5 py-3 bg-[#B8251E] border border-[#EAE2D0] text-sm font-bold text-[#EAE2D0] disabled:opacity-40"
            >
              Chạm
            </button>
          </div>
        </>
      )}
    </div>
  );
};
