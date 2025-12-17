/**
 * StorageUtils: Bộ công cụ hỗ trợ làm việc với LocalStorage.
 * Mục đích:
 * 1. Viết ngắn gọn hơn (không cần gọi localStorage.getItem/setItem dài dòng).
 * 2. Tự động xử lý JSON.parse và JSON.stringify để tránh lỗi quên convert dữ liệu.
 */
export const StorageUtils = {
  /**
   * Lấy dữ liệu từ LocalStorage
   * @param {string} key - Tên khóa (key) muốn lấy
   * @returns {any} - Dữ liệu đã được parse về dạng gốc (Object/Array) hoặc null nếu không có
   */
  get(key) {
    const data = localStorage.getItem(key);
    // Nếu có dữ liệu thì parse từ JSON string sang Object/Array, ngược lại trả về null
    return data ? JSON.parse(data) : null;
  },

  /**
   * Lưu dữ liệu vào LocalStorage
   * @param {string} key - Tên khóa (key) muốn lưu
   * @param {any} value - Dữ liệu cần lưu (Object, Array, String,...)
   */
  set(key, value) {
    // Tự động chuyển đổi dữ liệu sang chuỗi JSON trước khi lưu
    localStorage.setItem(key, JSON.stringify(value));
  },

  /**
   * Xóa một key khỏi LocalStorage
   * @param {string} key - Tên khóa muốn xóa
   */
  remove(key) {
    localStorage.removeItem(key);
  },
};
