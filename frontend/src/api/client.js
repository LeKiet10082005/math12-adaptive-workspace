import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

export const authApi = {
  login: (credentials) => api.post("/auth/login", credentials),
  me: () => api.get("/auth/me"),
};

export const coursesApi = {
  tree: () => api.get("/courses/tree"),
};

export const topicsApi = {
  documents: (topicId) => api.get(`/topics/${encodeURIComponent(topicId)}/documents`),
};

export const homeworkApi = {
  submit: (payload) => api.post("/homework/submit", payload),
};

export const studentApi = {
  progress: () => api.get("/student/progress"),
  submissions: () => api.get("/student/submissions"),
};

export const adminApi = {
  classGroups: () => api.get("/admin/class-groups"),
  analytics: (params) => api.get("/admin/analytics", { params }),
};

// Tự động đính kèm Bearer Token.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Token hết hạn: xóa phiên và tải lại để quay về trang đăng nhập.
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && localStorage.getItem("token")) {
      localStorage.removeItem("token");
      window.location.reload();
    }
    err.userMessage = getApiErrorMessage(err);
    return Promise.reject(err);
  }
);

function getApiErrorMessage(err) {
  if (!err.response) {
    return "Không thể kết nối tới máy chủ học liệu. Vui lòng kiểm tra kết nối mạng hoặc khởi động lại Backend rồi thử lại.";
  }

  switch (err.response.status) {
    case 400:
    case 422:
      return "Thông tin gửi lên chưa hợp lệ. Vui lòng kiểm tra lại nội dung và thử lại.";
    case 401:
      return "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại để tiếp tục.";
    case 403:
      return "Tài khoản hiện chưa được phép thực hiện thao tác này. Vui lòng liên hệ giáo viên nếu cần hỗ trợ.";
    case 404:
      return "Không tìm thấy nội dung bạn cần. Vui lòng tải lại trang hoặc chọn chuyên đề khác.";
    case 409:
      return "Dữ liệu vừa thay đổi nên thao tác chưa thể hoàn tất. Vui lòng tải lại và thử lại.";
    case 429:
      return "Bạn đang thao tác hơi nhanh. Vui lòng đợi một chút rồi thử lại.";
    default:
      if (err.response.status >= 500) {
        return "Máy chủ đang gặp sự cố khi xử lý yêu cầu. Vui lòng thử lại sau ít phút.";
      }
      return "Chưa thể hoàn tất yêu cầu. Vui lòng thử lại hoặc liên hệ giáo viên nếu lỗi tiếp tục.";
  }
}

export const errorMessage = (err) =>
  err?.userMessage || getApiErrorMessage(err || {});
