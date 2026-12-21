import React, { useState } from 'react';
import { Download } from 'lucide-react';
import { ARCHIVE_DOCS, HIDDEN_SECRETS, INVENTORY_CATALOG } from '../data/archive';
import { createNewGameState, DEFAULT_SETTINGS } from '../engine/stealth';
import { exportGodotProjectZip } from '../engine/godotProjectExporter';
import { exportAllTexturesZip } from '../engine/texturePackExporter';
import { triggerBlobDownload } from '../engine/downloadHelper';
import { soundEngine } from '../audio/soundEngine';
import {
  GameStateSnapshot,
  SaveSlotRecord,
  SettingsState,
  TextSpeed,
} from '../types/game';
import { ItemSketchArt } from './PortraitArt';

// 1. PROLOGUE OVERLAY (9/3/1945 & Controls Guide)
export const PrologueOverlay: React.FC<{
  playerName: string;
  onContinue: () => void;
}> = ({ playerName, onContinue }) => {
  const [page, setPage] = useState<0 | 1>(0);

  return (
    <div className="fixed inset-0 z-40 bg-[#0B0A09] flex items-center justify-center p-6">
      <div className="w-full max-w-2xl ink-panel p-6 sm:p-10 text-[#EAE2D0]">
        {page === 0 ? (
          <>
            <div className="text-xs font-mono-tabular uppercase tracking-[0.2em] text-[#D49B42] mb-3">
              Chương 1 · Đêm Trước Cơn Bão
            </div>
            <h1 className="font-display font-bold text-2xl sm:text-3xl mb-5 text-balance">
              Hà Nội, những tháng đói kém nhất năm 1945
            </h1>
            <div className="space-y-4 text-sm sm:text-base leading-relaxed text-[#EAE2D0]/90">
              <p>
                Đêm <strong className="text-[#EAE2D0]">9/3/1945</strong>, quân Nhật nổ súng đảo chính lật đổ Pháp tại Đông Dương. Người ta tưởng bớt một ách, nào ngờ lại mang thêm ách mới khốc liệt hơn.
              </p>
              <p>
                Cũng trong tháng Ba ấy, nạn đói Ất Dậu lên tới đỉnh điểm. Thóc gạo bị vơ vét, người chạy đói từ các tỉnh gục chết dọc vỉa hè phố cổ mà không ai kịp chôn. Đèn đường tắt ngấm từ lâu, lính tuần đi lại suốt đêm.
              </p>
              <p className="text-[#D49B42]">
                {playerName} chỉ là một người dân thường — không siêu năng lực, không vũ khí. Chỉ có sự kiên nhẫn, trí tuệ và lòng quả cảm âm thầm giữa đêm tối.
              </p>
            </div>
            <div className="mt-8 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  setPage(1);
                }}
                className="px-6 py-2.5 bg-[#B8251E] text-[#EAE2D0] text-sm font-semibold hover:bg-[#D6342A]"
              >
                Hướng dẫn điều khiển &rarr;
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="text-xs font-mono-tabular uppercase tracking-[0.2em] text-[#D49B42] mb-3">
              Chuẩn Bị Bước Vào Đêm
            </div>
            <h2 className="font-display font-bold text-2xl mb-5">Phím điều khiển &amp; Quy tắc sinh tồn</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm mb-6">
              <div className="border border-[#EAE2D0]/20 p-3.5 bg-[#161412]">
                <div className="font-mono-tabular text-[#D49B42] text-xs mb-1">WASD / Mũi tên · Shift / Ctrl</div>
                <div>Giữ <strong>Shift</strong> để chạy nhanh (âm lượng tăng dần, chỉ lính gần nghe khi vượt 68%) · Giữ <strong>Ctrl</strong> để rón rén êm ái.</div>
              </div>
              <div className="border border-[#EAE2D0]/20 p-3.5 bg-[#161412]">
                <div className="font-mono-tabular text-[#D49B42] text-xs mb-1">Click chuột / Z / E / Enter</div>
                <div>Nhấp thẳng vào nhân vật, cánh cửa hoặc vật thể ở gần (hoặc nhấn phím Z) để tương tác.</div>
              </div>
              <div className="border border-[#EAE2D0]/20 p-3.5 bg-[#161412]">
                <div className="font-mono-tabular text-[#D6342A] text-xs mb-1">Q Im lặng · Space Nín thở</div>
                <div>Nhấn giữ <strong>Q</strong> để im lặng — đèn lính canh sẽ không phát hiện ra bạn. Khi bị chiếu vào, bạn có <strong>2 giây</strong> để thoát trước khi bị bắt.</div>
              </div>
              <div className="border border-[#EAE2D0]/20 p-3.5 bg-[#161412]">
                <div className="font-mono-tabular text-[#D49B42] text-xs mb-1">Esc (Tạm dừng) · M · C · I</div>
                <div>Mở menu Tạm dừng để vào Lộ trình, Ký ức (Tư liệu) và Túi vải gai (hoặc dùng phím tắt M, C, I).</div>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <button
                type="button"
                onClick={() => setPage(0)}
                className="text-xs text-[#9E9382] hover:text-[#EAE2D0]"
              >
                &larr; Quay lại bối cảnh
              </button>
              <button
                type="button"
                data-start="true"
                onClick={onContinue}
                className="px-6 py-2.5 bg-[#B8251E] text-[#EAE2D0] text-sm font-semibold hover:bg-[#D6342A]"
              >
                Vào Gác trọ Phố Hàng Phèn
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

// 2. SETTINGS MODAL (Sổ tay liên lạc bọc vải — Phòng Bảo Mật)
export const SettingsModal: React.FC<{
  settings: SettingsState;
  gameState?: GameStateSnapshot;
  onChange: (next: SettingsState) => void;
  onClose: () => void;
}> = ({ settings, gameState, onChange, onClose }) => {
  const speeds: { id: TextSpeed; label: string }[] = [
    { id: 'cham', label: 'Chậm' },
    { id: 'vua', label: 'Vừa' },
    { id: 'nhanh', label: 'Nhanh' },
    { id: 'ngay', label: 'Tức Thì' },
  ];
  const [packProgress, setPackProgress] = useState<{
    running: boolean;
    done: number;
    total: number;
    label: string;
    message: string | null;
    isError: boolean;
  }>({ running: false, done: 0, total: 1, label: '', message: null, isError: false });

  const handleDownloadPack = async (mode: 'textures' | 'godot4') => {
    if (packProgress.running) return;
    setPackProgress({
      running: true,
      done: 0,
      total: 1,
      label:
        mode === 'godot4'
          ? 'Đang chuyển đổi GDScript & scenes Godot 4...'
          : 'Đang chuẩn bị tài nguyên...',
      message: null,
      isError: false,
    });
    try {
      const snapshot = gameState ?? createNewGameState('Minh', 'nam');
      const exporter = mode === 'godot4' ? exportGodotProjectZip : exportAllTexturesZip;
      const { blob, filename, fileCount } = await exporter({
        gameState: snapshot,
        onProgress: (done, total, label) => {
          setPackProgress({ running: true, done, total, label, message: null, isError: false });
        },
      });
      triggerBlobDownload(blob, filename);
      setPackProgress({
        running: false,
        done: 1,
        total: 1,
        label: '',
        message:
          mode === 'godot4'
            ? `Đã tải dự án Godot 4 (${fileCount} tệp). Giải nén rồi mở project.godot trong Godot 4.`
            : `Đã tải gói tài nguyên (${fileCount} tệp PNG/SVG).`,
        isError: false,
      });
    } catch {
      setPackProgress({
        running: false,
        done: 0,
        total: 1,
        label: '',
        message: 'Không thể tạo gói tải xuống. Vui lòng thử lại.',
        isError: true,
      });
    }
  };

  return (
    <div role="dialog" aria-label="Thiết Lập" className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl paper-giay-do border-4 border-[#2C241B] shadow-2xl p-5 sm:p-8 relative max-h-[90vh] overflow-y-auto ink-scroll">
        <div className="flex items-start justify-between border-b-2 border-[#2C241B]/30 pb-3 mb-5">
          <div>
            <div className="text-[11px] font-mono-tabular uppercase tracking-[0.2em] text-[#7A6A55]">
              Sổ Tay Liên Lạc · Bọc Vải
            </div>
            <h2 className="font-display font-bold text-2xl text-[#1A1714]">Thiết Lập Hệ Thống</h2>
          </div>
          <div className="border-2 border-[#B8251E] px-2.5 py-1 text-[10px] font-mono-tabular font-bold text-[#B8251E] tracking-wider rotate-[-2deg]">
            PHÒNG BẢO MẬT - TỔNG BỘ CỨU QUỐC
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-[#1A1714]">
          {/* Left Page */}
          <div className="space-y-5 md:pr-4 md:border-r md:border-[#2C241B]/20">
            <div>
              <div className="font-semibold mb-2">Tốc Độ Chữ</div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {speeds.map((sp) => (
                  <button
                    key={sp.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playTabSwitch();
                      onChange({ ...settings, textSpeed: sp.id });
                    }}
                    className={`px-2 py-1.5 text-xs border transition-colors ${
                      settings.textSpeed === sp.id
                        ? 'bg-[#B8251E] text-[#EAE2D0] border-[#B8251E] font-semibold'
                        : 'border-[#2C241B]/40 hover:border-[#2C241B]'
                    }`}
                  >
                    {sp.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-semibold">Tiếng Động Môi Trường (SFX)</span>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    onChange({ ...settings, sfxEnabled: !settings.sfxEnabled });
                  }}
                  className={`px-2.5 py-1 text-xs border font-mono-tabular ${
                    settings.sfxEnabled
                      ? 'border-[#2C241B] text-[#1A1714]'
                      : 'border-[#B8251E] text-[#B8251E] line-through'
                  }`}
                >
                  {settings.sfxEnabled ? 'Đang Bật' : 'Tắt Tiếng'}
                </button>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.sfxVolume}
                onChange={(e) => onChange({ ...settings, sfxVolume: Number(e.target.value) })}
                className="w-full accent-[#B8251E]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-semibold">Nhạc Nền (BGM)</span>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    onChange({ ...settings, bgmEnabled: !settings.bgmEnabled });
                  }}
                  className={`px-2.5 py-1 text-xs border font-mono-tabular ${
                    settings.bgmEnabled
                      ? 'border-[#2C241B] text-[#1A1714]'
                      : 'border-[#B8251E] text-[#B8251E] line-through'
                  }`}
                >
                  {settings.bgmEnabled ? 'Đang Bật' : 'Tắt Tiếng'}
                </button>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.bgmVolume}
                onChange={(e) => onChange({ ...settings, bgmVolume: Number(e.target.value) })}
                className="w-full accent-[#B8251E]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-semibold">Tiếng Thầm / Giọng Đọc</span>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    onChange({ ...settings, whisperEnabled: !settings.whisperEnabled });
                  }}
                  className={`px-2.5 py-1 text-xs border font-mono-tabular ${
                    settings.whisperEnabled
                      ? 'border-[#2C241B] text-[#1A1714]'
                      : 'border-[#B8251E] text-[#B8251E] line-through'
                  }`}
                >
                  {settings.whisperEnabled ? 'Đang Bật' : 'Tắt Tiếng'}
                </button>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.whisperVolume}
                onChange={(e) => onChange({ ...settings, whisperVolume: Number(e.target.value) })}
                className="w-full accent-[#B8251E]"
              />
            </div>
          </div>

          {/* Right Page */}
          <div className="space-y-5">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-semibold">Độ Tương Phản / Tầm Nhìn Đêm (Gamma)</span>
                <span className="font-mono-tabular text-xs">{Math.round(settings.nightGamma * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.6}
                max={1.2}
                step={0.05}
                value={settings.nightGamma}
                onChange={(e) => onChange({ ...settings, nightGamma: Number(e.target.value) })}
                className="w-full accent-[#B8251E]"
              />
              <p className="text-xs text-[#5B4F40] mt-1">
                Điều chỉnh bán kính ánh đèn dầu và độ sâu màn sương đen (Fog of War) trong Chương 1.
              </p>
            </div>

            <div className="border-t border-[#2C241B]/20 pt-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-semibold">Joystick ảo &amp; Nút Chạm (Cảm ứng)</span>
                <button
                  type="button"
                  onClick={() =>
                    onChange({ ...settings, touchControlsEnabled: !settings.touchControlsEnabled })
                  }
                  className={`px-3 py-1 text-xs border font-semibold ${
                    settings.touchControlsEnabled
                      ? 'bg-[#B8251E] text-[#EAE2D0] border-[#B8251E]'
                      : 'border-[#2C241B]/40'
                  }`}
                >
                  {settings.touchControlsEnabled ? 'Luôn Bật' : 'Tự Động (Mobile)'}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs block mb-1">Cỡ Joystick ({Math.round(settings.joystickSize * 100)}%)</label>
                  <input
                    type="range"
                    min={0.8}
                    max={1.3}
                    step={0.05}
                    value={settings.joystickSize}
                    onChange={(e) => onChange({ ...settings, joystickSize: Number(e.target.value) })}
                    className="w-full accent-[#B8251E]"
                  />
                </div>
                <div>
                  <label className="text-xs block mb-1">Độ rõ ({Math.round(settings.joystickOpacity * 100)}%)</label>
                  <input
                    type="range"
                    min={0.35}
                    max={0.95}
                    step={0.05}
                    value={settings.joystickOpacity}
                    onChange={(e) => onChange({ ...settings, joystickOpacity: Number(e.target.value) })}
                    className="w-full accent-[#B8251E]"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.leftHanded}
                  onChange={(e) => onChange({ ...settings, leftHanded: e.target.checked })}
                  className="accent-[#B8251E]"
                />
                <span>Đổi sang chế độ thuận tay trái</span>
              </label>
            </div>

            <div className="border-t border-[#2C241B]/20 pt-4 space-y-2.5">
              <div className="font-semibold">Tải Game Godot 4 &amp; Tài Nguyên</div>
              <p className="text-xs text-[#5B4F40] leading-relaxed">
                Xuất toàn bộ game sang <strong>GDScript (Godot 4.7)</strong> gồm project.godot, 16 scene .tscn, 14 script .gd (đầy đủ giao diện, sương mù đêm, minimap tròn, lịch sử kèm minh họa, bộ tổng hợp âm thanh môi trường 15 khu vực &amp; SFX cử chỉ, lính tuần hành lang), dữ liệu JSON và trọn bộ hình ảnh/texture.
              </p>
              <button
                type="button"
                disabled={packProgress.running}
                onClick={() => handleDownloadPack('godot4')}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-[#B8251E] text-[#EAE2D0] text-xs font-semibold hover:bg-[#D6342A] disabled:opacity-60 disabled:cursor-wait transition-colors"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>
                  {packProgress.running
                    ? `Đang đóng gói ${packProgress.done}/${packProgress.total}...`
                    : 'Tải Dự Án Game Godot 4 (.zip)'}
                </span>
              </button>
              <button
                type="button"
                disabled={packProgress.running}
                onClick={() => handleDownloadPack('textures')}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-[#2C241B] text-[#EAE2D0] text-xs font-semibold hover:bg-[#3F352A] disabled:opacity-60 disabled:cursor-wait transition-colors"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>Chỉ Tải Toàn Bộ Tài Nguyên Texture (.zip)</span>
              </button>
              {packProgress.running && (
                <div className="space-y-1">
                  <div className="w-full h-2 bg-[#2C241B]/15 overflow-hidden">
                    <div
                      className="h-full bg-[#B8251E] transition-all duration-100"
                      style={{
                        width: `${Math.min(100, Math.round((packProgress.done / Math.max(1, packProgress.total)) * 100))}%`,
                      }}
                    />
                  </div>
                  <div className="text-[11px] font-mono-tabular text-[#5B4F40] truncate">
                    {packProgress.label}
                  </div>
                </div>
              )}
              {packProgress.message && (
                <div
                  className={`text-xs font-medium ${
                    packProgress.isError ? 'text-[#B8251E]' : 'text-[#2C5E2E]'
                  }`}
                >
                  {packProgress.message}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t-2 border-[#2C241B]/25 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => onChange(DEFAULT_SETTINGS)}
            className="px-4 py-2 border-2 border-[#B8251E] text-[#B8251E] text-sm font-semibold hover:bg-[#B8251E]/10"
          >
            Hoàn Tác
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-[#B8251E] text-[#EAE2D0] text-sm font-semibold hover:bg-[#D6342A]"
          >
            Quay Lại
          </button>
        </div>
      </div>
    </div>
  );
};

// 3. ARCHIVE MODAL (Ký ức: 23 Tư liệu & 34 Chi tiết ẩn)
export const ArchiveModal: React.FC<{
  unlockedDocs: string[];
  foundSecrets: string[];
  onClose: () => void;
}> = ({ unlockedDocs, foundSecrets, onClose }) => {
  const [tab, setTab] = useState<'docs' | 'secrets'>('docs');
  const [chapterFilter, setChapterFilter] = useState<0 | 1 | 2 | 3>(0);

  const filteredDocs = ARCHIVE_DOCS.filter((d) => chapterFilter === 0 || d.chapter === chapterFilter);
  const filteredSecrets = HIDDEN_SECRETS.filter((s) => chapterFilter === 0 || s.chapter === chapterFilter);

  return (
    <div role="dialog" aria-label="Hồi Ức Đã Qua" className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl ink-panel p-5 sm:p-7 max-h-[88vh] flex flex-col text-[#EAE2D0]">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#EAE2D0]/20">
          <div>
            <h2 className="font-display font-bold text-2xl">Hồi Ức Đã Qua (Ký ức)</h2>
            <p className="text-xs text-[#9E9382] font-mono-tabular mt-0.5">
              Tư liệu lịch sử: {unlockedDocs.length}/23 · Chi tiết ẩn: {foundSecrets.length}/34 (Ch.1: 8 · Ch.2: 16 · Ch.3: 10)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 border border-[#EAE2D0]/40 text-xs hover:border-[#D49B42]"
          >
            Đóng [Esc]
          </button>
        </div>

        {/* Tabs & Chapter Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3 my-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playTabSwitch();
                setTab('docs');
              }}
              className={`px-3.5 py-1.5 text-xs font-semibold border ${
                tab === 'docs' ? 'bg-[#B8251E] border-[#B8251E]' : 'border-[#EAE2D0]/25 text-[#9E9382]'
              }`}
            >
              23 Tư Liệu Lịch Sử
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playTabSwitch();
                setTab('secrets');
              }}
              className={`px-3.5 py-1.5 text-xs font-semibold border ${
                tab === 'secrets' ? 'bg-[#B8251E] border-[#B8251E]' : 'border-[#EAE2D0]/25 text-[#9E9382]'
              }`}
            >
              34 Chi Tiết Ẩn
            </button>
          </div>

          <div className="flex gap-1.5 text-xs">
            {([0, 1, 2, 3] as const).map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => {
                  soundEngine.playTabSwitch();
                  setChapterFilter(ch);
                }}
                className={`px-2.5 py-1 border ${
                  chapterFilter === ch ? 'border-[#D49B42] text-[#D49B42]' : 'border-[#EAE2D0]/20 text-[#9E9382]'
                }`}
              >
                {ch === 0 ? 'Tất cả' : `Chương ${ch}`}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto ink-scroll space-y-3 pr-1">
          {tab === 'docs'
            ? filteredDocs.map((doc) => {
                const unlocked = unlockedDocs.includes(doc.id);
                return (
                  <div
                    key={doc.id}
                    className={`border p-4 ${
                      unlocked ? 'border-[#EAE2D0]/30 bg-[#171411]' : 'border-[#EAE2D0]/10 bg-[#110F0D] opacity-65'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                      <span className="font-display font-bold text-base text-[#EAE2D0]">
                        {unlocked ? doc.title : 'Tư liệu chưa mở khóa'}
                      </span>
                      <span className="text-xs font-mono-tabular text-[#D49B42]">
                        Chương {doc.chapter} · {doc.date}
                      </span>
                    </div>
                    {unlocked ? (
                      <>
                        <p className="text-sm text-[#EAE2D0]/90 leading-relaxed mb-2">{doc.excerpt}</p>
                        <p className="text-xs text-[#9E9382] leading-relaxed mb-1.5">{doc.context}</p>
                        <div className="text-[11px] text-[#D49B42]/90 italic">Nguồn đối chiếu: {doc.source}</div>
                      </>
                    ) : (
                      <p className="text-xs text-[#9E9382]">
                        Hãy trò chuyện sâu với nhân vật hoặc tìm các manh mối ẩn trong Chương {doc.chapter} để mở khóa tư liệu này.
                      </p>
                    )}
                  </div>
                );
              })
            : filteredSecrets.map((sec) => {
                const found = foundSecrets.includes(sec.id);
                return (
                  <div
                    key={sec.id}
                    className={`border p-3.5 ${
                      found ? 'border-[#D49B42]/45 bg-[#191612]' : 'border-[#EAE2D0]/10 bg-[#110F0D] opacity-60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-sm">
                        {found ? sec.title : 'Chi tiết ẩn chưa khám phá'}
                      </span>
                      <span className="text-xs font-mono-tabular text-[#9E9382]">
                        Chương {sec.chapter} · {sec.location}
                      </span>
                    </div>
                    <p className="text-xs text-[#9E9382] mt-1">
                      {found ? sec.description : 'Khám phá kỹ các góc phòng, đồ vật và nhánh hỏi thăm trên phố.'}
                    </p>
                  </div>
                );
              })}
        </div>
      </div>
    </div>
  );
};

// 4. INVENTORY MODAL (Túi vải gai)
export const InventoryModal: React.FC<{
  gameState: GameStateSnapshot;
  onClose: () => void;
}> = ({ gameState, onClose }) => {
  return (
    <div role="dialog" aria-label="Túi vải gai" className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl ink-panel p-5 sm:p-6 text-[#EAE2D0]">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#EAE2D0]/20">
          <div>
            <h2 className="font-display font-bold text-xl">Túi Vải Gai Đeo Chéo</h2>
            <p className="text-xs text-[#9E9382]">Mỗi vật mang theo đều giữ một mảnh ký ức mùa thu 1945</p>
          </div>
          <button type="button" onClick={onClose} className="px-3 py-1 border border-[#EAE2D0]/30 text-xs">
            Đóng
          </button>
        </div>
        <div className="space-y-3 max-h-[62vh] overflow-y-auto ink-scroll">
          {gameState.inventoryIds.length === 0 ? (
            <p className="text-sm text-[#9E9382]">Chiếc túi vải hiện đang trống.</p>
          ) : (
            gameState.inventoryIds.map((id) => {
              const item = INVENTORY_CATALOG[id];
              if (!item) return null;
              return (
                <div key={id} className="flex items-start gap-3.5 border border-[#EAE2D0]/20 p-3 bg-[#171411]">
                  <ItemSketchArt sketchType={item.sketchType} />
                  <div>
                    <div className="font-semibold text-sm text-[#EAE2D0]">
                      {item.name}
                      {id === 'item_leaflets' && (
                        <span className="ml-2 text-xs font-mono-tabular text-[#D49B42]">
                          ({gameState.leafletsRemaining} tờ)
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#9E9382] mt-1 leading-relaxed">{item.memoryNote}</p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

// 5. SAVE / LOAD SLOTS MODAL
export const SaveLoadModal: React.FC<{
  mode: 'save' | 'load';
  slots: SaveSlotRecord[];
  onSelectSlot: (slot: 1 | 2 | 3) => void;
  onClose: () => void;
}> = ({ mode, slots, onSelectSlot, onClose }) => {
  return (
    <div role="dialog" aria-label={mode === 'save' ? 'Lưu hành trình' : 'Tiếp tục hành trình'} className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
      <div className="w-full max-w-xl ink-panel p-6 text-[#EAE2D0]">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#EAE2D0]/20">
          <h2 className="font-display font-bold text-xl">
            {mode === 'save' ? 'Chọn Ô Lưu Hành Trình (3 Ô)' : 'Tiếp Tục Từ Sổ Lưu'}
          </h2>
          <button type="button" onClick={onClose} className="px-3 py-1 border border-[#EAE2D0]/30 text-xs">
            Đóng
          </button>
        </div>
        <div className="space-y-3">
          {slots.map((rec) => (
            <button
              key={rec.slot}
              type="button"
              disabled={mode === 'load' && !rec.data}
              onClick={() => onSelectSlot(rec.slot)}
              className="w-full text-left border border-[#EAE2D0]/25 p-4 bg-[#171411] hover:border-[#D49B42] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-mono-tabular text-xs text-[#D49B42]">Ô LƯU {rec.slot}</span>
                {rec.data && (
                  <span className="text-xs font-mono-tabular text-[#9E9382]">
                    {new Date(rec.data.updatedAt).toLocaleString('vi-VN')}
                  </span>
                )}
              </div>
              {rec.data ? (
                <div>
                  <div className="font-semibold text-sm">
                    {rec.data.playerName} ({rec.data.gender === 'nam' ? 'Nam' : 'Nữ'}) · Chương {rec.data.chapter}
                  </div>
                  <div className="text-xs text-[#9E9382] mt-0.5">
                    {rec.data.lastSaveLabel} · {rec.data.foundSecrets.length}/34 chi tiết ẩn · {rec.data.unlockedDocs.length}/23 tư liệu
                  </div>
                </div>
              ) : (
                <div className="text-xs text-[#9E9382]">Ô trống chưa có dữ liệu lưu</div>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

// 6. PAUSE MODAL
export const PauseModal: React.FC<{
  chapter: 1 | 2 | 3;
  isFinalMap?: boolean;
  gameState?: GameStateSnapshot;
  onResume: () => void;
  onSkipMap: () => void;
  onOpenSave: () => void;
  onOpenRouteMap?: () => void;
  onOpenArchive: () => void;
  onOpenInventory?: () => void;
  onOpenSettings: () => void;
  onReturnTitle: () => void;
}> = ({
  chapter,
  isFinalMap = false,
  gameState,
  onResume,
  onSkipMap,
  onOpenSave,
  onOpenRouteMap,
  onOpenArchive,
  onOpenInventory,
  onOpenSettings,
  onReturnTitle,
}) => {
  const [dlState, setDlState] = useState<{
    running: boolean;
    done: number;
    total: number;
    message: string | null;
    isError: boolean;
  }>({ running: false, done: 0, total: 1, message: null, isError: false });

  const handleDownloadFullGame = async () => {
    if (dlState.running) return;
    setDlState({ running: true, done: 0, total: 1, message: null, isError: false });
    try {
      const snapshot = gameState ?? createNewGameState('Minh', 'nam');
      const { blob, filename, fileCount } = await exportGodotProjectZip({
        gameState: snapshot,
        onProgress: (done, total) => setDlState({ running: true, done, total, message: null, isError: false }),
      });
      triggerBlobDownload(blob, filename);
      setDlState({
        running: false,
        done: 1,
        total: 1,
        message: `Đã tải ${fileCount} tệp. Giải nén rồi mở project.godot trong Godot 4.7.`,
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
    <div role="dialog" aria-label="Tạm dừng" className="fixed inset-0 z-40 bg-black/80 flex items-center justify-center p-4">
      <div className="w-full max-w-sm ink-panel p-6 text-[#EAE2D0]">
        <h2 className="font-display font-bold text-2xl mb-1">Tạm Dừng</h2>
        <p className="text-xs text-[#9E9382] mb-4">Hà Nội, Mùa Thu 1945 · Chương {chapter}</p>
        <div className="flex flex-col gap-2">
          <button type="button" onClick={onResume} className="px-4 py-2.5 bg-[#B8251E] text-sm font-semibold hover:bg-[#D6342A]">
            Tiếp Tục Chơi
          </button>
          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={onOpenRouteMap}
              className="px-2 py-2 border border-[#D49B42]/55 bg-[#191612] text-xs text-[#E8C547] hover:bg-[#D49B42]/15"
            >
              Lộ trình [M]
            </button>
            <button
              type="button"
              onClick={onOpenArchive}
              className="px-2 py-2 border border-[#EAE2D0]/30 bg-[#191612] text-xs text-[#EAE2D0] hover:border-[#D49B42]"
            >
              Ký ức [C]
            </button>
            <button
              type="button"
              onClick={onOpenInventory}
              className="px-2 py-2 border border-[#EAE2D0]/30 bg-[#191612] text-xs text-[#EAE2D0] hover:border-[#D49B42]"
            >
              Túi vải [I]
            </button>
          </div>
          <button type="button" onClick={onSkipMap} className="px-4 py-2 border border-[#D49B42]/70 text-sm text-[#E8C547] hover:bg-[#D49B42]/15 font-medium">
            {isFinalMap ? 'Hoàn Thành & Kết Thúc (2/9) →' : 'Qua Map Sau (Xong Nhiệm Vụ) →'}
          </button>
          <button type="button" onClick={onOpenSave} className="px-4 py-2 border border-[#EAE2D0]/30 text-sm hover:border-[#D49B42]">
            Lưu Hành Trình (3 Ô)
          </button>
          <button type="button" onClick={onOpenSettings} className="px-4 py-2 border border-[#EAE2D0]/30 text-sm hover:border-[#D49B42]">
            Thiết Lập
          </button>
          <button
            type="button"
            disabled={dlState.running}
            onClick={handleDownloadFullGame}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-[#1B1713] border border-[#D49B42]/75 text-sm text-[#E8C547] font-semibold hover:bg-[#D49B42]/15 disabled:opacity-60 disabled:cursor-wait"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>
              {dlState.running
                ? `Đang đóng gói ${dlState.done}/${dlState.total}...`
                : 'Tải Toàn Bộ Game (.zip)'}
            </span>
          </button>
          {dlState.message && (
            <p className={`text-xs leading-snug ${dlState.isError ? 'text-[#D6342A]' : 'text-[#7BB875]'}`}>
              {dlState.message}
            </p>
          )}
          <button type="button" onClick={onReturnTitle} className="px-4 py-2.5 border border-[#EAE2D0]/20 text-sm text-[#9E9382] hover:text-[#EAE2D0]">
            Về Màn Hình Chính
          </button>
        </div>
      </div>
    </div>
  );
};

// 7. GAME OVER MODAL ("Lịch sử không đổi")
export const GameOverModal: React.FC<{
  reason: {
    title: string;
    detail: string;
    historicalNote: string;
    hint: string;
    restartFromBeginning?: boolean;
  };
  onRetry: () => void;
  onReturnTitle: () => void;
}> = ({ reason, onRetry, onReturnTitle }) => (
  <div role="dialog" aria-label="Thất bại" className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4">
    <div className="w-full max-w-xl ink-panel p-6 sm:p-8 text-[#EAE2D0]">
      <div className="text-xs font-mono-tabular uppercase tracking-[0.22em] text-[#D6342A] mb-2">
        Lịch Sử Không Đổi · Thất Bại Riêng Của Người Liên Lạc
      </div>
      <h2 className="font-display font-bold text-2xl sm:text-3xl mb-4">{reason.title}</h2>
      <p className="text-sm sm:text-base text-[#EAE2D0]/90 leading-relaxed mb-4">{reason.detail}</p>

      <div className="border border-[#EAE2D0]/20 bg-[#171411] p-3.5 text-xs text-[#9E9382] mb-3 leading-relaxed">
        <span className="text-[#D49B42] font-semibold">Sự kiện lịch sử: </span>
        {reason.historicalNote}
      </div>
      <div className="border border-[#D49B42]/40 bg-[#1A1610] p-3.5 text-xs text-[#EAE2D0] mb-6 leading-relaxed">
        <span className="text-[#D49B42] font-semibold">Gợi ý: </span>
        {reason.hint}
      </div>

      <div className="flex flex-wrap justify-end gap-3">
        <button
          type="button"
          onClick={onReturnTitle}
          className="px-4 py-2 border border-[#EAE2D0]/30 text-xs text-[#9E9382] hover:text-[#EAE2D0]"
        >
          Về Menu Chính
        </button>
        <button
          type="button"
          data-start="true"
          onClick={onRetry}
          className="px-5 py-2.5 bg-[#B8251E] text-sm font-semibold hover:bg-[#D6342A]"
        >
          {reason.restartFromBeginning ? 'Thực Hiện Lại Từ Đầu' : 'Thử Lại Từ Điểm Lưu Gần Nhất'}
        </button>
      </div>
    </div>
  </div>
);

// 8. CREDITS MODAL
export const CreditsModal: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <div role="dialog" aria-label="Lời Cảm Ơn" className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
    <div className="w-full max-w-lg ink-panel p-6 sm:p-8 text-[#EAE2D0]">
      <h2 className="font-display font-bold text-2xl mb-3">Lời Cảm Ơn &amp; Nguồn Đối Chiếu</h2>
      <p className="text-sm text-[#EAE2D0]/90 leading-relaxed mb-4">
        <strong>Ngọn Lửa Dưới Tro Tàn (Hà Nội, 1945)</strong> được xây dựng để tưởng nhớ những con người bình dị đã giữ vững lòng kiên định từ đêm tối nạn đói Ất Dậu đến ánh nắng Ba Đình ngày 2/9/1945.
      </p>
      <ul className="text-xs text-[#9E9382] space-y-1.5 mb-6 list-disc pl-4">
        <li>Hồ Chí Minh Toàn tập (Tập 4 — Tuyên ngôn Độc lập 2/9/1945)</li>
        <li>Kho lưu trữ Báo Cứu Quốc (1942–1945) &amp; Bảo tàng Cách mạng Việt Nam</li>
        <li>Biên niên sử Cách mạng Tháng Tám tại Hà Nội &amp; Đội Thanh niên Cứu quốc Hoàng Diệu</li>
      </ul>
      <div className="flex justify-end">
        <button type="button" onClick={onClose} className="px-5 py-2 bg-[#B8251E] text-sm font-semibold">
          Đóng
        </button>
      </div>
    </div>
  </div>
);

// 9. ENDING SUMMARY OVERLAY (2/9/1945)
export const EndingOverlay: React.FC<{
  gameState: GameStateSnapshot;
  onPlayAgain: () => void;
  onFreeRoam?: () => void;
  onReturnTitle: () => void;
}> = ({ gameState, onPlayAgain, onFreeRoam, onReturnTitle }) => (
  <div role="dialog" aria-label="Kết thúc hành trình" className="fixed inset-0 z-50 bg-[#0B0A09] flex items-center justify-center p-5 overflow-y-auto">
    <div className="w-full max-w-2xl ink-panel p-6 sm:p-10 text-[#EAE2D0]">
      <div className="text-xs font-mono-tabular uppercase tracking-[0.22em] text-[#D49B42] mb-2">
        Quảng Trường Ba Đình · 2/9/1945
      </div>
      <h2 className="font-display font-bold text-2xl sm:text-3xl mb-6">
        Dòng Chảy Lịch Sử — Kết Thúc Hành Trình
      </h2>

      <div className="space-y-3.5 text-sm sm:text-base leading-relaxed text-[#EAE2D0]/90 mb-7">
        <p>
          * Nhìn xuống bàn tay mình, vết xước nhỏ từ góc gạch lỏng gác trọ và mùi hồ dán khô từ những đêm rải truyền đơn dường như vẫn còn vương đâu đây.
        </p>
        <p>* Bạn nhận ra: Đất nước này đứng lên không phải nhờ phép màu.</p>
        <p>* Mà nhờ hàng vạn tấm lòng quả cảm, kiên định của những con người bình dị như bạn.</p>
        <p className="text-[#D49B42] font-semibold">
          * {gameState.playerName} chỉ là một giọt nước giữa biển người Ba Đình sáng nay. Nhưng chính những giọt nước ấy đã làm nên làn sóng lịch sử.
        </p>
      </div>

      {/* Mastery Metrics */}
      <div className="grid grid-cols-3 gap-3 mb-7">
        <div className="border border-[#EAE2D0]/20 bg-[#171411] p-3 text-center">
          <div className="font-display font-bold text-2xl text-[#D49B42] font-mono-tabular">
            {gameState.foundSecrets.length}/34
          </div>
          <div className="text-xs text-[#9E9382] mt-1">Chi tiết ẩn</div>
        </div>
        <div className="border border-[#EAE2D0]/20 bg-[#171411] p-3 text-center">
          <div className="font-display font-bold text-2xl text-[#EAE2D0] font-mono-tabular">
            {gameState.unlockedDocs.length}/23
          </div>
          <div className="text-xs text-[#9E9382] mt-1">Tư liệu lịch sử</div>
        </div>
        <div className="border border-[#EAE2D0]/20 bg-[#171411] p-3 text-center">
          <div className="font-display font-bold text-2xl text-[#B8251E] font-mono-tabular">
            {gameState.totalDefeats}
          </div>
          <div className="text-xs text-[#9E9382] mt-1">Lần thất bại</div>
        </div>
      </div>

      <div className="flex flex-wrap justify-between items-center gap-3">
        <button
          type="button"
          onClick={onReturnTitle}
          className="px-4 py-2 border border-[#EAE2D0]/30 text-sm text-[#9E9382] hover:text-[#EAE2D0]"
        >
          Về Màn Hình Chính
        </button>
        <div className="flex flex-wrap items-center gap-2.5">
          {onFreeRoam && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                onFreeRoam();
              }}
              className="px-5 py-2.5 border border-[#D49B42] bg-[#1D1812] text-sm font-semibold text-[#E8C547] hover:bg-[#D49B42]/20"
            >
              Dạo Phố Tự Do
            </button>
          )}
          <button
            type="button"
            data-start="true"
            onClick={onPlayAgain}
            className="px-6 py-2.5 bg-[#B8251E] text-sm font-semibold hover:bg-[#D6342A]"
          >
            Chơi Lại Từ Đầu
          </button>
        </div>
      </div>
    </div>
  </div>
);

// 9. CHAPTER INTERLUDE TRANSITION CARD
export const InterludeOverlay: React.FC<{
  dateTitle: string;
  heading: string;
  quote: string;
  onDone: () => void;
}> = ({ dateTitle, heading, quote, onDone }) => {
  React.useEffect(() => {
    const timer = window.setTimeout(onDone, 2600);
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyZ' || e.code === 'Escape') {
        e.preventDefault();
        onDone();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
    };
  }, [onDone]);

  return (
    <div
      role="dialog"
      aria-label={heading}
      onClick={onDone}
      className="fixed inset-0 z-50 bg-[#0B0A09]/96 flex items-center justify-center p-6 cursor-pointer"
    >
      <div className="w-full max-w-xl border-y-2 border-[#D49B42]/70 py-10 px-6 text-center text-[#EAE2D0]">
        <div className="text-xs font-mono-tabular uppercase tracking-[0.26em] text-[#D49B42] mb-3">
          {dateTitle}
        </div>
        <h2 className="font-display font-bold text-2xl sm:text-3xl mb-4 text-balance">
          {heading}
        </h2>
        <p className="text-sm sm:text-base italic text-[#EAE2D0]/85 leading-relaxed mb-6">
          “{quote}”
        </p>
        <div className="text-[11px] font-mono-tabular text-[#9E9382]">
          Nhấn bất kỳ đâu hoặc chờ giây lát để bước tiếp...
        </div>
      </div>
    </div>
  );
};


