/**
 * Phân trang cho một mảng các phần tử.
 *
 * @param {Array} items - Mảng các phần tử cần phân trang.
 * @param {number} [page=1] - Số trang hiện tại.
 * @param {number} [perPage=10] - Số lượng phần tử trên mỗi trang.
 * @returns {object} - Đối tượng chứa thông tin phân trang và dữ liệu đã được cắt theo trang.
 */
export function paginate(items, page = 1, perPage = 10) {
  // Tính vị trí bắt đầu lấy dữ liệu (ví dụ: perPage = 10, trang 2 => offset = 10)
  const offset = perPage * (page - 1); 
  
  // Tính tổng số trang dựa trên tổng số phần tử và số lượng mỗi trang
  const totalPages = Math.ceil(items.length / perPage); 
  
  // Trích xuất các phần tử thuộc trang hiện tại bằng phương thức slice
  const paginatedItems = items.slice(offset, perPage * page);

  return {
    page: page,                // Số trang hiện tại
    perPage: perPage,          // Số lượng phần tử mỗi trang
    prePage: page - 1 > 0 ? page - 1 : null, // Số trang trước đó, trả về null nếu đang ở trang đầu
    nextPage: totalPages > page ? page + 1 : null, // Số trang tiếp theo, trả về null nếu đang ở trang cuối
    total: items.length,       // Tổng số phần tử ban đầu
    totalPages: totalPages,    // Tổng số trang sau khi chia
    data: paginatedItems,      // Danh sách các phần tử của trang hiện tại
  };
}