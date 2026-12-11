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
