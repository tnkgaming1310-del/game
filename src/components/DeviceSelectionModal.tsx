import React from 'react';
import { Monitor, Smartphone, Check } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

interface DeviceSelectionModalProps {
  isOpen: boolean;
  currentChoice?: 'pc' | 'mobile';
  onSelect: (choice: 'pc' | 'mobile') => void;
  onClose?: () => void;
}

export const DeviceSelectionModal: React.FC<DeviceSelectionModalProps> = ({
  isOpen,
  currentChoice = 'pc',
  onSelect,
  onClose,
}) => {
  if (!isOpen) return null;

  const handlePick = (choice: 'pc' | 'mobile') => {
    soundEngine.unlock();
    soundEngine.playStampSuccess();
    onSelect(choice);
  };

  return (
    <div
      role="dialog"
      aria-label="Chọn thiết bị chơi game"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/58 pointer-events-auto animate-fade-in"
    >
      <div className="w-full max-w-xl ink-panel border-2 border-[#D49B42]/70 bg-[#14110E] text-[#EAE2D0] p-6 shadow-2xl relative overflow-hidden">
        {/* Decorative corner accents */}
        <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-[#B8251E]" />
        <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-[#B8251E]" />
        <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-[#B8251E]" />
        <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-[#B8251E]" />

        <div className="text-center mb-6">
          <div className="text-xs uppercase font-mono-tabular tracking-[0.2em] text-[#D49B42] mb-1">
            Thiết lập điều khiển · Ngọn Lửa Dưới Tro Tàn
          </div>
          <h2 className="font-display font-bold text-xl sm:text-2xl text-[#EAE2D0] tracking-wide">
            BẠN ĐANG DÙNG THIẾT BỊ NÀO?
          </h2>
          <p className="text-xs text-[#9E9382] mt-1.5 max-w-md mx-auto">
            Hệ thống sẽ tối ưu hóa cần điều khiển ảo và các phím chức năng phù hợp nhất với thiết bị của bạn.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          {/* PC Option */}
          <button
            type="button"
            onClick={() => handlePick('pc')}
            className={`flex flex-col items-center text-center p-5 border-2 transition-all duration-150 group relative ${
              currentChoice === 'pc'
                ? 'border-[#D49B42] bg-[#B8251E]/18 shadow-[0_0_16px_rgba(212,155,66,0.2)]'
                : 'border-[#EAE2D0]/20 bg-[#1A1612] hover:border-[#D49B42]/70 hover:bg-[#201C17]'
            }`}
          >
            {currentChoice === 'pc' && (
              <span className="absolute top-2 right-2 text-[#D49B42]">
                <Check className="w-4 h-4" />
              </span>
            )}
            <div className="w-14 h-14 rounded-full bg-[#241E18] border border-[#D49B42]/40 flex items-center justify-center text-[#E8C547] mb-3 group-hover:scale-105 transition-transform">
              <Monitor className="w-7 h-7" />
            </div>
            <div className="font-display font-bold text-base text-[#EAE2D0] mb-1">
              Máy tính (PC / Laptop)
            </div>
            <div className="text-xs text-[#D49B42] font-mono-tabular mb-2">Bàn phím & Chuột</div>
            <ul className="text-[11px] text-[#9E9382] space-y-1 text-left w-full mt-2 pt-2 border-t border-[#EAE2D0]/10 font-mono-tabular">
              <li>• WASD / Mũi tên: Di chuyển</li>
              <li>• Shift: Chạy nhanh · Ctrl: Rón rén</li>
              <li>• Space: Nhịp tim & Nín thở</li>
              <li>• Q: Im lặng · E/Z/Click: Tương tác</li>
              <li className="text-[#7BB875] font-semibold">✓ Ẩn joystick để màn hình rộng thoáng</li>
            </ul>
          </button>

          {/* Mobile Option */}
          <button
            type="button"
            onClick={() => handlePick('mobile')}
            className={`flex flex-col items-center text-center p-5 border-2 transition-all duration-150 group relative ${
              currentChoice === 'mobile'
                ? 'border-[#D49B42] bg-[#B8251E]/18 shadow-[0_0_16px_rgba(212,155,66,0.2)]'
                : 'border-[#EAE2D0]/20 bg-[#1A1612] hover:border-[#D49B42]/70 hover:bg-[#201C17]'
            }`}
          >
            {currentChoice === 'mobile' && (
              <span className="absolute top-2 right-2 text-[#D49B42]">
                <Check className="w-4 h-4" />
              </span>
            )}
            <div className="w-14 h-14 rounded-full bg-[#241E18] border border-[#D49B42]/40 flex items-center justify-center text-[#E8C547] mb-3 group-hover:scale-105 transition-transform">
              <Smartphone className="w-7 h-7" />
            </div>
            <div className="font-display font-bold text-base text-[#EAE2D0] mb-1">
              Điện thoại / Máy tính bảng
            </div>
            <div className="text-xs text-[#D49B42] font-mono-tabular mb-2">Màn hình cảm ứng</div>
            <ul className="text-[11px] text-[#9E9382] space-y-1 text-left w-full mt-2 pt-2 border-t border-[#EAE2D0]/10 font-mono-tabular">
              <li className="text-[#E8C547] font-semibold">• Bật Cần điều khiển ảo (Joystick)</li>
              <li>• Nút cảm ứng góc phải [Rón rén]</li>
              <li>• Nút [Nín thở] & [Im lặng]</li>
              <li>• Nút [Tương tác] & chạm màn hình</li>
              <li className="text-[#7BB875] font-semibold">✓ Tối ưu cho thao tác 2 tay trên màn hình</li>
            </ul>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-[#EAE2D0]/15 text-xs text-[#9E9382]">
          <span>Bạn có thể đổi lại bất cứ lúc nào trong mục Thiết Lập [P]</span>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 border border-[#EAE2D0]/30 text-[#EAE2D0] hover:border-[#D49B42] transition-colors"
            >
              Đóng
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
