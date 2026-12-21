import { ChapterHistoryEntry, ChapterId } from '../types/game';

export const CHAPTER_HISTORY_ENTRIES: Record<ChapterId, ChapterHistoryEntry> = {
  1: {
    chapter: 1,
    periodLabel: 'Chương 1 · Tháng 7 – đầu tháng 8/1945',
    title: 'Đêm Tối Phố Cũ Và Những Tờ Truyền Đơn Giấy Bản',
    subtitle: 'Từ nạn đói Ất Dậu đến ngọn lửa tuyên truyền bí mật giữa lòng Hà Nội',
    timeline: [
      { date: '9/3/1945', event: 'Nhật đảo chính Pháp tại Đông Dương; thiết lập lệnh giới nghiêm khắp Hà Nội.' },
      { date: 'Tháng 3–7/1945', event: 'Nạn đói Ất Dậu cướp đi sinh mạng của gần 2 triệu đồng bào miền Bắc.' },
      { date: 'Cuối tháng 7/1945', event: 'Các cơ sở Việt Minh nội thành in đá và rải truyền đơn kêu gọi cứu quốc.' },
    ],
    slides: [
      {
        imagePath: '/assets/history/history_ch1_leaflets.jpg',
        caption: 'Phố cũ Hà Nội đêm giới nghiêm — người liên lạc lặng lẽ dán truyền đơn giấy bản dưới bóng mái ngói.',
        yearLabel: 'Cuối tháng 7/1945',
        detailParagraphs: [
          'Sau cuộc đảo chính ngày 9/3/1945, Hà Nội chìm trong bầu không khí ngột ngạt của lệnh giới nghiêm, đèn đường bị che tối để phòng không và lính tuần tra dày đặc quanh các ngã tư lớn. Trong các ngõ hẹp như Hàng Phèn, Hàng Bồ hay gần chợ Đông, đói khát và sợ hãi đè nặng lên từng nếp nhà.',
          'Chính trong hoàn cảnh khắc nghiệt ấy, các thanh niên cứu quốc đã giữ liên lạc bằng mật hiệu gõ cửa, đèn dầu vặn nhỏ và những xấp truyền đơn gấp kín trong đáy giỏ. Mỗi tờ giấy bản dán lên tường gạch ẩm rêu không chỉ là thông tin, mà còn là tín hiệu rằng nhân dân không hề đơn độc.',
        ],
      },
      {
        imagePath: '/assets/history/history_ch1_press.jpg',
        caption: 'Hiệu in đá bí mật sau ngõ chợ — mực in thủ công và giấy bản được chuyền tay trong đêm.',
        yearLabel: 'Đầu tháng 8/1945',
        detailParagraphs: [
          'Không có nhà in hiện đại hay phương tiện liên lạc nhanh, những cơ sở cách mạng nội thành hoạt động dựa trên sự che chở thầm lặng của thợ in, tiểu thương và người lao động nghèo. Từng bản in đá phải thực hiện gấp rút vào nửa đêm để tránh tiếng động và mùi mực lọt ra ngoài.',
          'Những tờ báo bí mật như Cờ Giải Phóng hay truyền đơn cứu quốc đã lan dần qua các xưởng thợ, khu chợ và gác trọ sinh viên, giúp người dân nhìn thấy nguyên nhân sâu xa của nạn đói và chuẩn bị tinh thần cho thời cơ lịch sử đang tới gần.',
        ],
      },
    ],
    summaryQuote: 'Khi cả thành phố chìm trong bóng tối, một tờ giấy bản dán đúng chỗ đủ thắp sáng niềm tin cho cả một góc phố.',
  },
  2: {
    chapter: 2,
    periodLabel: 'Chương 2 · Ngày 15/8 – 17/8/1945',
    title: 'Thời Cơ Ngàn Năm Và Quảng Trường Nhà Hát Lớn',
    subtitle: 'Vận động quần chúng ba giới và bước ngoặt mít tinh chiều 17/8/1945',
    timeline: [
      { date: '15/8/1945', event: 'Nhật Hoàng tuyên bố đầu hàng Đồng minh vô điều kiện; chính quyền tay sai rệu rã.' },
      { date: '16/8/1945', event: 'Các tổ tuyên truyền tỏa về xưởng máy, chợ búa và trường học vận động quần chúng.' },
      { date: 'Chiều 17/8/1945', event: 'Biển người tại Quảng trường Nhà hát Lớn biến cuộc mít tinh thành cuộc tuần hành ủng hộ Việt Minh.' },
    ],
    slides: [
      {
        imagePath: '/assets/history/history_ch2_mobilize.jpg',
        caption: 'Vận động công nhân, tiểu thương và học sinh Hà Nội trong ngày 16/8/1945.',
        yearLabel: 'Ngày 16/8/1945',
        detailParagraphs: [
          'Ngay khi tin Nhật đầu hàng lan về Hà Nội đêm 15/8/1945, cục diện chính trị xoay chuyển từng giờ. Thành ủy Hà Nội xác định muốn giành chính quyền ít đổ máu, lực lượng tiên phong phải thuyết phục được sự đồng lòng của mọi tầng lớp từ thợ cơ khí, tiểu thương buôn vải đến học sinh, sinh viên.',
          'Các cuộc vận động diễn ra không bằng sự ép buộc mà bằng lý lẽ thấu tình đạt lý: giải thích về nạn đói, bảo vệ kế sinh nhai của người buôn bán nhỏ, giữ kỷ luật ôn hòa và khơi dậy lòng tự tôn dân tộc. Chỉ trong một ngày, mạng lưới cảm tình cách mạng đã phủ khắp nội thành.',
        ],
      },
      {
        imagePath: '/assets/history/history_ch2_rally.jpg',
        caption: 'Chiều 17/8/1945 tại Nhà hát Lớn Hà Nội — cờ đỏ sao vàng tung bay giữa biển người đồng lòng.',
        yearLabel: 'Chiều 17/8/1945',
        detailParagraphs: [
          'Chiều 17/8/1945, Tổng hội viên chức tổ chức mít tinh tại Quảng trường Nhà hát Lớn nhằm ủng hộ chính phủ Trần Trọng Kim. Nhưng ngay khi buổi lễ vừa bắt đầu, hàng vạn người dân cùng lực lượng Tự vệ cứu quốc đã chủ động tiến lên lễ đài, kéo lá cờ đỏ sao vàng cỡ lớn và biến quảng trường thành cuộc biểu dương lực lượng của Mặt trận Việt Minh.',
          'Đoàn biểu tình sau đó đi qua các tuyến phố chính trong trật tự kỷ luật chặt chẽ. Cuộc mít tinh chiều 17/8 đã làm suy sụp hoàn toàn ý chí đối phó của bộ máy cũ, mở đường trực tiếp cho cuộc Tổng khởi nghĩa sáng 19/8/1945.',
        ],
      },
    ],
    summaryQuote: 'Sức mạnh lớn nhất không nằm ở vũ khí trên tay, mà ở khoảnh khắc hàng vạn người xa lạ cùng nhìn về một lá cờ.',
  },
  3: {
    chapter: 3,
    periodLabel: 'Chương 3 · Ngày 19/8 – 2/9/1945',
    title: 'Tổng Khởi Nghĩa 19/8 Và Nắng Thu Ba Đình',
    subtitle: 'Từ Phủ Khâm sai Bắc Bộ đến bản Tuyên ngôn Độc lập khai sinh nước Việt Nam mới',
    timeline: [
      { date: 'Sáng 19/8/1945', event: 'Hơn 20 vạn đồng bào tập trung trước Nhà hát Lớn, tỏa đi chiếm các công sở trọng yếu.' },
      { date: 'Chiều 19/8/1945', event: 'Nhân dân làm chủ Phủ Khâm sai Bắc Bộ và thuyết phục lực lượng Bảo an binh đứng về phía cách mạng.' },
      { date: '2/9/1945', event: 'Chủ tịch Hồ Chí Minh đọc Tuyên ngôn Độc lập tại Quảng trường Ba Đình trước khoảng 50 vạn đồng bào.' },
    ],
    slides: [
      {
        imagePath: '/assets/history/history_ch3_palace.jpg',
        caption: 'Sáng và chiều 19/8/1945 — đoàn người tràn vào tiếp quản Phủ Khâm sai Bắc Bộ trong không khí hào hùng.',
        yearLabel: 'Ngày 19/8/1945',
        detailParagraphs: [
          'Sáng 19/8/1945, hơn 20 vạn đồng bào nội thành và ngoại thành tập hợp trước Nhà hát Lớn rồi chia thành nhiều mũi tiến về Phủ Khâm sai Bắc Bộ, Trại Bảo an binh, Kho bạc và Sở Cảnh sát Trung ương. Dưới áp lực của khối đại đoàn kết và thái độ ôn hòa nhưng kiên quyết, cuộc giành chính quyền ở Hà Nội diễn ra nhanh chóng và thắng lợi trọn vẹn ngay trong ngày.',
          'Đêm 19/8, Hà Nội rực sáng ánh đèn và sắc đỏ của cờ sao. Những người từng đi trong bóng tối cuối tháng 7 giờ đây có thể ngẩng cao đầu giữa phố phường tự do, cùng nhau giữ gìn an ninh trật tự chờ đón ngày lễ lớn nhất của dân tộc.',
        ],
      },
      {
        imagePath: '/assets/history/history_ch3_badinh.jpg',
        caption: 'Sáng 2/9/1945 tại Quảng trường Ba Đình — cả đất nước lắng nghe lời Tuyên ngôn Độc lập.',
        yearLabel: 'Ngày 2/9/1945',
        detailParagraphs: [
          'Đúng 14 giờ ngày 2/9/1945, dưới bầu trời thu trong xanh của Quảng trường Ba Đình, khoảng 50 vạn người dân đứng kín trong hàng ngũ chỉnh tề. Trên lễ đài dựng bằng gỗ mộc giản dị, Chủ tịch Hồ Chí Minh thay mặt Chính phủ lâm thời đọc bản Tuyên ngôn Độc lập, khai sinh nước Việt Nam Dân chủ Cộng hòa.',
          'Câu hỏi giản dị mà sâu sắc "Tôi nói đồng bào nghe rõ không?" đã xóa nhòa mọi khoảng cách giữa lễ đài và biển người bên dưới. Ngọn lửa nhỏ âm ỉ dưới tro tàn của những đêm tối Hà Nội năm 1945 từ đây đã trở thành ánh sáng độc lập cho muôn thế hệ mai sau.',
        ],
      },
    ],
    summaryQuote: 'Nước Việt Nam có quyền hưởng tự do và độc lập, và sự thật đã thành một nước tự do, độc lập.',
  },
};

export function getChapterHistory(chapter: ChapterId): ChapterHistoryEntry {
  return CHAPTER_HISTORY_ENTRIES[chapter];
}
