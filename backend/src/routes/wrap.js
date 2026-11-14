/** Bọc handler async để lỗi được chuyển vào error middleware (Express 4 không tự bắt). */
export const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
