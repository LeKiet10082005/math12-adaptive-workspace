export const COURSE_TITLES = {
  K: "Khóa K: Kiến thức nền tảng",
  I: "Khóa I: Chuyên đề nâng cao",
  E: "Khóa E: Tổng ôn E1–E7",
  T: "Khóa T: Luyện đề TK1–TK2",
  P2: "Dự đoán trọng tâm phần II: Đúng/Sai trong đề thi THPTQG",
  P3: "Dự đoán trọng tâm phần III: Trả lời ngắn trong đề thi THPTQG",
  DE_SO: "Chữa đề Trường – Sở",
};

export const CHAPTER_TITLES = {
  KA: "Chương: Đạo hàm và ứng dụng trong bài toán thực tiễn",
  KB: "Chương: Thống kê và các đại lượng đặc trưng",
  KC: "Chương: Nguyên hàm, tích phân và ứng dụng",
  KD: "Chương: Xác suất có điều kiện – Xác suất toàn phần và công thức Bayes",
  KE: "Chương: Hình học không gian Oxyz",
  KF: "Chương: Phương pháp tọa độ trong không gian",
  IA: "Chương: Bài toán tối ưu hóa",
  EA: "Chương: Tổng hợp kiến thức",
  TA: "Chương: Đề luyện tập",
  P2A: "Chương: Câu hỏi Đúng/Sai",
  P3A: "Chương: Câu hỏi Trả lời ngắn",
  E_P2: "Dự đoán trọng tâm phần II: Đúng/Sai trong đề thi THPTQG",
  E_P3: "Dự đoán trọng tâm phần III: Trả lời ngắn trong đề thi THPTQG",
  T_SO: "Chữa đề thi THPTQG các trường – Sở",
  E1: "Tổng ôn chương 1: Hàm số",
  E2: "Tổng ôn chương 2: Thống kê",
  E3: "Tổng ôn góc trong hình học không gian cổ điển",
  E4: "Tổng ôn khoảng cách trong hình học không gian cổ điển",
  E5: "Tổng ôn dãy số, cấp số cộng và cấp số nhân",
  E6: "Tổng ôn lượng giác",
  E7: "Tổng ôn mũ, logarit",
  TK1: "Bộ 10 đề ôn thi THPTQG 2027 mức 8 – 8,5 điểm",
  TK2: "Bộ 10 đề ôn thi THPTQG 2027 mức 9 – 9,5 điểm",
  IB: "Chương: Các số đặc trưng đo mức độ phân tán của mẫu số liệu ghép nhóm",
  IC: "Chương: Nguyên hàm, tích phân",
  ID: "Chương: Xác suất có điều kiện – Xác suất toàn phần và công thức Bayes",
  I_THXS: "Chinh phục tổ hợp và xác suất lớp 10 – 11",
  IE: "Chương: Vectơ và hệ trục tọa độ trong không gian",
  IF: "Chương: Phương pháp tọa độ trong không gian",
};

export const TOPIC_TITLES = {
  KA1: "Tính đơn điệu và cực trị của hàm số",
  KA2: "Giá trị lớn nhất và giá trị nhỏ nhất của hàm số",
  KA3: "Ứng dụng đạo hàm để giải quyết vấn đề thực tiễn",
  KB1: "Khoảng biến thiên và khoảng tứ phân vị",
  KB2: "Phương sai và độ lệch chuẩn",
  KC1: "Nguyên hàm",
  KC2: "Tích phân",
  IA1: "Các bài toán tối ưu hóa về kinh tế",
  EA1: "Ôn tập tổng hợp",
  TA1: "Đề luyện tập số 1",
  P2A1: "Luyện tập dạng Đúng/Sai",
  P3A1: "Luyện tập dạng Trả lời ngắn",
  IA2: "Các bài toán tối ưu hóa về tốc độ thay đổi của một đại lượng",
  IA3: "Các bài toán tối ưu hóa về hình học",
  IA4: "Các bài toán thực tế về khảo sát đồ thị hàm số",
  IB1: "Mẫu số liệu bị khuyết",
  IE5: "Các bài toán cực trị về tổng min và hiệu max",
  IF1: "Cực trị thuần túy về góc – khoảng cách trong Oxyz",
  EP2_01: "Chuyên đề Đúng/Sai trọng tâm 01",
  EP3_01: "Chuyên đề Trả lời ngắn trọng tâm 01",
  TSO_01: "Chữa đề thi thử Sở / Trường 01",
};

export function getCourseDisplayTitle(courseId, rawName) {
  return COURSE_TITLES[courseId] || String(rawName || courseId);
}

export function getChapterDisplayTitle(chapterId, rawName) {
  return CHAPTER_TITLES[chapterId] || String(rawName || chapterId);
}

export function getTopicDisplayTitle(topicId, rawName) {
  return TOPIC_TITLES[topicId] || String(rawName || topicId);
}
