import React, { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { Gender, GameStateSnapshot } from '../types/game';
import { soundEngine } from '../audio/soundEngine';
import { exportGodotProjectZip } from '../engine/godotProjectExporter';
import { triggerBlobDownload } from '../engine/downloadHelper';
import { createNewGameState } from '../engine/stealth';

interface TitleScreenProps {
  playerName: string;
  gender: Gender;
  hasAnySave: boolean;
  unlockedDocsCount: number;
  foundSecretsCount: number;
  totalDefeats?: number;
  gameState?: GameStateSnapshot;
  isTouchControls?: boolean;
  introPhase?: 'none' | 'zooming_window' | 'blackout' | 'brighten_zoom_character';
  disabledHotkeys?: boolean;
  onNameChange: (name: string) => void;
  onGenderChange: (g: Gender) => void;
  onNewGame: () => void;
  onOpenContinue: () => void;
  onOpenArchive: () => void;
  onOpenSettings: () => void;
  onOpenCredits: () => void;
  onLeaveStreet: () => void;
  onOpenDeviceModal?: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  playerName,
  gender,
  hasAnySave,
  unlockedDocsCount,
  foundSecretsCount,
  totalDefeats = 0,
  gameState,
  isTouchControls = false,
  introPhase = 'none',
  disabledHotkeys = false,
  onNameChange,
  onGenderChange,
  onNewGame,
  onOpenContinue,
  onOpenArchive,
  onOpenSettings,
  onOpenCredits,
  onLeaveStreet,
  onOpenDeviceModal,
}) => {
  const [dlState, setDlState] = useState<{
    running: boolean;
    done: number;
    total: number;
    message: string | null;
    isError: boolean;
  }>({ running: false, done: 0, total: 1, message: null, isError: false });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (disabledHotkeys || introPhase !== 'none') return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        soundEngine.unlock();
        soundEngine.playPaperRustle();
        onNewGame();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onNewGame, disabledHotkeys, introPhase]);

  const hoverCue = () => {
    soundEngine.unlock();
    soundEngine.playPaperRustle();
  };

  const handleDownloadFullGame = async () => {
    if (dlState.running) return;
    soundEngine.unlock();
    setDlState({ running: true, done: 0, total: 1, message: null, isError: false });
    try {
      const snapshot = gameState ?? createNewGameState(playerName || 'Minh', gender);
      const { blob, filename, fileCount } = await exportGodotProjectZip({
        gameState: snapshot,
        onProgress: (done, total) => {
          setDlState({ running: true, done, total, message: null, isError: false });
        },
      });
      triggerBlobDownload(blob, filename);
      setDlState({
        running: false,
        done: 1,
        total: 1,
        message: `Đã tải ${fileCount} tệp. Giải nén rồi mở project.godot trong Godot 4!`,
        isError: false,
      });
    } catch {
      setDlState({
        running: false,
        done: 0,
        total: 1,
        message: 'Không thể đóng gói game. Vui lòng thử lại.',
        isError: true,
      });
    }
  };

  return (
    <div
      className={`fixed inset-0 z-20 flex flex-col justify-between p-6 md:p-12 lg:p-16 pointer-events-none transition-opacity duration-700 ${
        introPhase !== 'none' ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* Left 45% negative-space column for title lockup & menu */}
      <div className="w-full max-w-lg my-auto pointer-events-auto">
        {/* Custom Woodcut / Ink Title Lockup */}
        <div className="mb-8">
          <div className="flex items-center gap-3 text-xs tracking-[0.22em] uppercase text-[#9E9382] mb-3 font-mono-tabular">
            <span>Hà Nội, Mùa Thu 1945</span>
            <span aria-hidden="true">·</span>
            <span>3 Chương Lịch Sử</span>
          </div>

          <svg viewBox="0 0 460 118" className="w-full max-w-[440px] h-auto mb-2" role="img" aria-label="Ngọn Lửa Dưới Tro Tàn">
            <rect x="2" y="6" width="8" height="104" fill="#B8251E" />
            <text
              x="22"
              y="48"
              fill="#EAE2D0"
              fontFamily="Playfair Display, Georgia, serif"
              fontWeight="800"
              fontSize="40"
              letterSpacing="1"
            >
              NGỌN LỬA
            </text>
            <text
              x="22"
              y="96"
              fill="#EAE2D0"
              fontFamily="Playfair Display, Georgia, serif"
              fontWeight="700"
              fontSize="36"
              letterSpacing="1"
            >
              DƯỚI TRO TÀN
            </text>
            <line x1="22" y1="110" x2="365" y2="110" stroke="#B8251E" strokeWidth="2.5" />
          </svg>
          <p className="text-sm text-[#9E9382] max-w-md leading-relaxed">
            Thử thách lòng kiên nhẫn, trí tuệ và kỷ luật bất bạo động giữa những đêm đen tối nhất dẫn tới Quảng trường Ba Đình.
          </p>
        </div>

        {/* Compact Protagonist Name & Gender Setup */}
        <div className="mb-6 pb-5 border-b border-[#EAE2D0]/15 flex flex-wrap items-end gap-4">
          <div className="flex-1 min-w-[160px]">
            <label htmlFor="hero-name" className="block text-xs text-[#9E9382] mb-1.5">
              Tên nhân vật
            </label>
            <input
              id="hero-name"
              type="text"
              maxLength={18}
              value={playerName}
              onChange={(e) => onNameChange(e.target.value)}
              placeholder="Minh"
              className="w-full bg-[#161412]/90 border border-[#EAE2D0]/30 px-3 py-2 text-sm text-[#EAE2D0] focus:outline-none focus:border-[#D49B42]"
            />
          </div>
          <div>
            <span className="block text-xs text-[#9E9382] mb-1.5">Vai diễn</span>
            <div className="flex border border-[#EAE2D0]/30 bg-[#161412]/90">
              <button
                type="button"
                onClick={() => {
                  soundEngine.unlock();
                  soundEngine.playTabSwitch();
                  onGenderChange('nam');
                }}
                className={`px-3.5 py-2 text-sm transition-colors whitespace-nowrap ${
                  gender === 'nam' ? 'bg-[#B8251E] text-[#EAE2D0] font-semibold' : 'text-[#9E9382] hover:text-[#EAE2D0]'
                }`}
              >
                Nam
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.unlock();
                  soundEngine.playTabSwitch();
                  onGenderChange('nu');
                }}
                className={`px-3.5 py-2 text-sm transition-colors whitespace-nowrap ${
                  gender === 'nu' ? 'bg-[#B8251E] text-[#EAE2D0] font-semibold' : 'text-[#9E9382] hover:text-[#EAE2D0]'
                }`}
              >
                Nữ
              </button>
            </div>
          </div>
        </div>

        {/* Left-aligned Menu Options with Vermilion Brushstroke Hover */}
        <nav aria-label="Menu chính" className="flex flex-col items-start gap-1.5">
          <button
            type="button"
            disabled={!hasAnySave}
            onMouseEnter={hoverCue}
            onClick={() => {
              soundEngine.unlock();
              soundEngine.playUiClick();
              onOpenContinue();
            }}
            className="group relative px-4 py-2 text-left text-base font-medium transition-transform duration-150 disabled:opacity-40 disabled:cursor-not-allowed hover:translate-x-2 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D49B42]"
          >
            <span className="absolute inset-y-1 left-0 w-0 bg-[#B8251E]/80 transition-all duration-150 group-hover:w-full group-disabled:w-0 -z-10" />
            <span className="text-[#D49B42] mr-2.5 font-mono-tabular">&rarr;</span>
            <span>Tiếp Tục</span>
          </button>

          <button
            type="button"
            data-start="true"
            onMouseEnter={hoverCue}
            onClick={(e) => {
              e.currentTarget.blur();
              soundEngine.unlock();
              soundEngine.playPaperRustle();
              onNewGame();
            }}
            className="group relative px-4 py-2.5 text-left text-lg font-display font-bold tracking-wide text-[#EAE2D0] transition-transform duration-150 hover:translate-x-2 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D49B42]"
          >
            <span className="absolute inset-y-0.5 left-0 w-1.5 bg-[#B8251E] transition-all duration-150 group-hover:w-full -z-10" />
            <span className="text-[#EAE2D0] mr-2.5 font-mono-tabular">&rarr;</span>
            <span>Bắt Đầu Mới</span>
          </button>

          <button
            type="button"
            onMouseEnter={hoverCue}
            onClick={() => {
              soundEngine.unlock();
              soundEngine.playUiClick();
              onOpenArchive();
            }}
            className="group relative px-4 py-2 text-left text-base text-[#EAE2D0]/90 transition-transform duration-150 hover:translate-x-2 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D49B42]"
          >
            <span className="absolute inset-y-1 left-0 w-0 bg-[#B8251E]/80 transition-all duration-150 group-hover:w-full -z-10" />
            <span className="text-[#9E9382] group-hover:text-[#EAE2D0] mr-2.5 font-mono-tabular">&rarr;</span>
            <span>Hồi Ức Đã Qua</span>
            <span className="ml-3 text-xs text-[#9E9382] font-mono-tabular">
              {foundSecretsCount}/34 · {unlockedDocsCount}/23 · {totalDefeats} thất bại
            </span>
          </button>

          <button
            type="button"
            onMouseEnter={hoverCue}
            onClick={() => {
              soundEngine.unlock();
              soundEngine.playUiClick();
              onOpenSettings();
            }}
            className="group relative px-4 py-2 text-left text-base text-[#EAE2D0]/90 transition-transform duration-150 hover:translate-x-2 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D49B42]"
          >
            <span className="absolute inset-y-1 left-0 w-0 bg-[#B8251E]/80 transition-all duration-150 group-hover:w-full -z-10" />
            <span className="text-[#9E9382] group-hover:text-[#EAE2D0] mr-2.5 font-mono-tabular">&rarr;</span>
            <span>Thiết Lập</span>
          </button>

          {onOpenDeviceModal && (
            <button
              type="button"
              onMouseEnter={hoverCue}
              onClick={() => {
                soundEngine.unlock();
                soundEngine.playUiClick();
                onOpenDeviceModal();
              }}
              className="group relative px-4 py-2 text-left text-base text-[#EAE2D0]/90 transition-transform duration-150 hover:translate-x-2 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D49B42]"
            >
              <span className="absolute inset-y-1 left-0 w-0 bg-[#B8251E]/80 transition-all duration-150 group-hover:w-full -z-10" />
              <span className="text-[#D49B42] mr-2.5 font-mono-tabular">&rarr;</span>
              <span>Thiết Bị: {isTouchControls ? 'Mobile (Cảm ứng)' : 'PC (Bàn phím)'}</span>
            </button>
          )}

          <button
            type="button"
            onMouseEnter={hoverCue}
            onClick={() => {
              soundEngine.unlock();
              soundEngine.playUiClick();
              onOpenCredits();
            }}
            className="group relative px-4 py-2 text-left text-base text-[#EAE2D0]/90 transition-transform duration-150 hover:translate-x-2 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D49B42]"
          >
            <span className="absolute inset-y-1 left-0 w-0 bg-[#B8251E]/80 transition-all duration-150 group-hover:w-full -z-10" />
            <span className="text-[#9E9382] group-hover:text-[#EAE2D0] mr-2.5 font-mono-tabular">&rarr;</span>
            <span>Lời Cảm Ơn</span>
          </button>

          <button
            type="button"
            onMouseEnter={hoverCue}
            onClick={() => {
              soundEngine.unlock();
              soundEngine.playUiClick();
              onLeaveStreet();
            }}
            className="group relative px-4 py-2 text-left text-base text-[#9E9382] hover:text-[#EAE2D0] transition-transform duration-150 hover:translate-x-2 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D49B42]"
          >
            <span className="absolute inset-y-1 left-0 w-0 bg-[#B8251E]/60 transition-all duration-150 group-hover:w-full -z-10" />
            <span className="mr-2.5 font-mono-tabular">&rarr;</span>
            <span>Rời Phố</span>
          </button>

          <div className="pt-3 mt-2 border-t border-[#EAE2D0]/15 w-full max-w-xs space-y-2">
            <button
              type="button"
              disabled={dlState.running}
              onMouseEnter={hoverCue}
              onClick={handleDownloadFullGame}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-[#1B1713]/95 border border-[#D49B42]/75 text-[#E8C547] text-sm font-semibold hover:bg-[#D49B42]/15 hover:border-[#E8C547] disabled:opacity-60 disabled:cursor-wait transition-colors"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>
                {dlState.running
                  ? `Đang đóng gói ${dlState.done}/${dlState.total}...`
                  : 'Tải Toàn Bộ Game (Godot 4 .zip)'}
              </span>
            </button>
            {dlState.running && (
              <div className="w-full h-1.5 bg-[#EAE2D0]/15 overflow-hidden">
                <div
                  className="h-full bg-[#D49B42] transition-all duration-100"
                  style={{
                    width: `${Math.min(100, Math.round((dlState.done / Math.max(1, dlState.total)) * 100))}%`,
                  }}
                />
              </div>
            )}
            {dlState.message && (
              <p className={`text-xs leading-snug ${dlState.isError ? 'text-[#D6342A]' : 'text-[#7BB875]'}`}>
                {dlState.message}
              </p>
            )}
          </div>
        </nav>
      </div>

      {/* Single flat borderless control hint in bottom safe margin */}
      <div className="text-xs text-[#9E9382] font-mono-tabular tracking-wide">
        {isTouchControls
          ? 'Màn hình cảm ứng: Cần điều khiển ảo góc trái · Nút hành động góc phải · Chạm để tương tác'
          : 'WASD / Mũi tên Di chuyển · Shift Chạy · Ctrl Rón rén · Space Nhịp tim & Nín thở · Q Im lặng · Click / Z Tương tác · Esc Tạm dừng'}
      </div>
    </div>
  );
};

