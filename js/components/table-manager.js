import { StorageUtils } from "../ultils/storage.js";
import { paginate } from "../ultils/pagination.js";
import { renderCandidateTable } from "./table.js";
import { PaginationComponent } from "./pagination.js";
import { removeVietnameseTones } from "../ultils/format.js"; 

export const TableManager = {
  // Trạng thái cục bộ của bảng
  state: {
    currentPage: 1,
    recordsPerPage: 15,
    searchQuery: "", // Thêm trạng thái tìm kiếm
  },

  // Lưu trữ các phần tử DOM cần thiết
  ui: {},

  init() {
    this.cacheDOM();
    this.bindEvents();
    this.refresh();
  },

  cacheDOM() {
    this.ui = {
      body: document.querySelector(".table tbody"),
      totalRecord: document.querySelector(".total-record b"),
      select: document.querySelector(".pagination-select"),
      prev: document.querySelector(".pagination-info .icon-left"),
      next: document.querySelector(".pagination-info .icon-right"),
      info: document.querySelector(".pagination-info .mr-4"),
      checkAll: document.querySelector("thead .table-checkbox"), // Checkbox tổng
      searchInput: document.querySelector(".toolbar-grid-left .search"), // Ô input tìm kiếm
    };
  },

  bindEvents() {
    // Nút Trang trước
    this.ui.prev.onclick = () => {
      if (this.state.currentPage > 1) {
        this.state.currentPage--;
        this.refresh();
      }
    };

    // Nút Trang sau
    this.ui.next.onclick = () => {
      const filteredData = this.getFilteredData(); // Lấy dữ liệu đã lọc để tính tổng trang
      if (
        this.state.currentPage <
        Math.ceil(filteredData.length / this.state.recordsPerPage)
      ) {
        this.state.currentPage++;
        this.refresh();
      }
    };

    // Thay đổi số bản ghi trên trang
    this.ui.select.onchange = (e) => {
      this.state.recordsPerPage = +e.target.value;
      this.state.currentPage = 1;
      this.refresh();
    };

    // Sự kiện tìm kiếm tức thời: nhập đến đâu tìm đến đấy
    if (this.ui.searchInput) {
      this.ui.searchInput.oninput = (e) => {
        this.state.searchQuery = e.target.value.trim().toLowerCase();
        this.state.currentPage = 1; // Reset về trang 1 khi tìm kiếm
        this.refresh();
      };
    }
  },

  // Hàm lọc dữ liệu dựa trên searchQuery (Hỗ trợ Tên, Email, Số điện thoại)
  getFilteredData() {
    const all = StorageUtils.get("candidates") || [];
    if (!this.state.searchQuery) return all;

    // Chuyển từ khóa tìm kiếm về không dấu
    const searchNoTone = removeVietnameseTones(
      this.state.searchQuery.toLowerCase()
    );

    return all.filter((item) => {
      // Chuyển các trường dữ liệu về không dấu để so sánh
      const nameNoTone = removeVietnameseTones((item.name || "").toLowerCase());
      const emailNoTone = removeVietnameseTones(
        (item.email || "").toLowerCase()
      );
      const phone = item.phone || "";

      return (
        nameNoTone.includes(searchNoTone) ||
        emailNoTone.includes(searchNoTone) ||
        phone.includes(searchNoTone)
      );
    });
  },

  /**
   * Làm mới bảng dữ liệu
   * @param {number} forcePage - Ép buộc về trang cụ thể (thường là 1)
   */
  refresh(forcePage = null) {
    if (forcePage) this.state.currentPage = forcePage;

    // LẤY DỮ LIỆU ĐÃ QUA BỘ LỌC TÌM KIẾM
    const filteredData = this.getFilteredData();

    // Phân trang trên danh sách đã lọc
    const paged = paginate(
      filteredData,
      this.state.currentPage,
      this.state.recordsPerPage
    );

    // Render dữ liệu vào Table
    renderCandidateTable(this.ui.body, paged.data);

    // Cập nhật giao diện phân trang (nút bấm, thông tin số trang)
    PaginationComponent.update(
      {
        totalRecord: this.ui.totalRecord,
        paginationInfo: this.ui.info,
        prevButton: this.ui.prev,
        nextButton: this.ui.next,
      },
      {
        total: filteredData.length, // Tổng số sau khi lọc
        current: this.state.currentPage,
        limit: this.state.recordsPerPage,
        count: paged.data.length,
      }
    );

    // QUAN TRỌNG: Reset checkbox tổng ở header khi chuyển trang
    if (this.ui.checkAll) this.ui.checkAll.checked = false;
  },
};