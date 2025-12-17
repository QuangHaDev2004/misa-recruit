import { CandidateValidator } from "./validator.js";
import { CandidateService } from "./service.js";
import { Toast } from "../../ultils/toast.js";
import { CandidateUI } from "./candidate-ui.js";
import { CandidateLogic } from "./candidate-logic.js";

export const CandidateFeature = {
  // Khởi tạo tính năng ứng viên
  init() {
    this.editingId = null; // ID của ứng viên đang chỉnh sửa (null nếu là thêm mới)
    this.originalData = null; // Lưu trữ dữ liệu gốc để so sánh thay đổi
    this.cacheDOM();
    if (this.btnOpen && this.popup) this.bindEvents();
    this.bindTableEvents();
  },

  // Truy vấn và lưu trữ các phần tử giao diện (DOM)
  cacheDOM() {
    this.btnOpen = document.querySelector("#btn-add-candidate");
    this.popup = document.querySelector("#add-candidate-popup");
    this.popupTitle = document.querySelector("#popup-title");
    this.form = document.querySelector("#candidate-form");
    this.inputName = document.querySelector("#candidate-name");
    this.avatarInput = document.querySelector("#candidate-avatar");
    this.avatarPreviewBox = document.querySelector(".show-image");

    // Lấy danh sách các Modal xác nhận (0: Cảnh báo đóng, 1: Xác nhận xóa)
    const modals = document.querySelectorAll("#confirm-modal");
    this.modalClose = modals[0];
    this.modalDelete = modals[1];

    // Các nút bấm trong Modal
    this.btnConfirmDelete = this.modalDelete?.querySelector(".btn-confirm-yes");
    this.btnConfirmClosePopup =
      this.modalClose?.querySelector(".btn-confirm-yes");

    // Thành phần Toolbar và Checkbox bảng
    this.checkAll = document.querySelector("thead .table-checkbox");
    this.btnToolbarDelete = document
      .querySelector(".icon-delete")
      ?.closest(".btn-toolbar");
  },

  // Đăng ký các sự kiện người dùng
  bindEvents() {
    // Xử lý khi bấm nút "Thêm ứng viên" trên Toolbar
    this.btnOpen.onclick = () => {
      this.editingId = null;
      this.originalData = null;
      this.popupTitle.innerText = "Thêm ứng viên"; // Reset tiêu đề popup
      this.openPopup();
    };

    // Xử lý nộp Form (Lưu dữ liệu)
    this.form.onsubmit = (e) => this.handleSubmit(e);

    // Xử lý thay đổi ảnh đại diện (Preview hình ảnh)
    this.avatarInput.onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (ev) =>
          (this.avatarPreviewBox.innerHTML = `<img src="${ev.target.result}" style="width:100%; height:100%; object-fit:cover; border-radius:50%;">`);
        reader.readAsDataURL(file);
      }
    };

    // Gán sự kiện đóng cho nút Hủy và dấu X của Popup chính
    const closeActions = [
      ...this.popup.querySelectorAll(".icon-closed"),
      document.querySelector("#btn-cancel-popup"),
    ];
    closeActions.forEach(
      (btn) => btn && (btn.onclick = () => this.handleCloseRequest())
    );

    // Xử lý Checkbox "Chọn tất cả" ở Header bảng và Cập nhật trạng thái nút xóa
    if (this.checkAll) {
      this.checkAll.onchange = (e) => {
        const rowCheckboxes = document.querySelectorAll(
          ".table tbody .table-checkbox"
        );
        rowCheckboxes.forEach((cb) => (cb.checked = e.target.checked));
        this.updateDeleteButtonState(); // Cập nhật trạng thái con trỏ và nút xóa
      };
    }

    // Khởi tạo trạng thái nút xóa lúc ban đầu (Mặc định là cấm kích)
    this.updateDeleteButtonState();

    // Xử lý nút Xóa hàng loạt trên Toolbar
    if (this.btnToolbarDelete) {
      this.btnToolbarDelete.onclick = () => {
        // Chỉ thực hiện nếu nút không có class disabled
        if (!this.btnToolbarDelete.classList.contains("disabled")) {
          this.handleBulkDeleteRequest();
        }
      };
    }

    // Đóng các Modal thông báo khi bấm nút "Không" hoặc dấu X của Modal
    document
      .querySelectorAll(".btn-confirm-no, #confirm-modal .icon-closed")
      .forEach((btn) => {
        btn.onclick = (e) =>
          e.currentTarget.closest(".popup-container").classList.add("d-none");
      });

    // Xử lý nút "Có" trong Modal cảnh báo khi thoát mà chưa lưu dữ liệu
    if (this.btnConfirmClosePopup)
      this.btnConfirmClosePopup.onclick = () => {
        this.modalClose.classList.add("d-none");
        this.closePopup();
      };
  },

  // Hàm mới: Cập nhật trạng thái nút xóa (Thêm/Xóa class disabled để điều khiển cursor)
  updateDeleteButtonState() {
    const selectedCbs = document.querySelectorAll(
      ".table tbody .table-checkbox:checked"
    );
    if (this.btnToolbarDelete) {
      if (selectedCbs.length > 0) {
        this.btnToolbarDelete.classList.remove("disabled"); // Cho phép kích, style bình thường
      } else {
        this.btnToolbarDelete.classList.add("disabled"); // Cấm kích, hiện cursor: not-allowed
      }
    }
  },

  // Xử lý logic xóa hàng loạt ứng viên đã chọn
  handleBulkDeleteRequest() {
    const selectedCbs = document.querySelectorAll(
      ".table tbody .table-checkbox:checked"
    );
    const ids = Array.from(selectedCbs).map((cb) => cb.value);

    if (ids.length === 0) return; // Bảo vệ thêm 1 tầng logic

    // Hiển thị Modal xác nhận xóa
    this.modalDelete.classList.remove("d-none");
    this.btnConfirmDelete.onclick = () => {
      if (CandidateService.deleteMany(ids)) {
        this.modalDelete.classList.add("d-none");
        if (this.checkAll) this.checkAll.checked = false; // Reset checkbox header

        this.updateDeleteButtonState(); // Reset trạng thái nút xóa về cấm kích
        Toast.success(`Đã xóa thành công ${ids.length} ứng viên`);
      }
    };
  },

  // Lắng nghe sự kiện click trên hàng của bảng (Dùng cho nút Sửa và Checkbox từng dòng)
  bindTableEvents() {
    document.querySelector(".table tbody")?.addEventListener("click", (e) => {
      // Khi kích vào checkbox từng dòng, kiểm tra để mở/khóa nút xóa trên Toolbar
      if (e.target.classList.contains("table-checkbox")) {
        this.updateDeleteButtonState();
      }

      const editBtn = e.target.closest(".btn-edit-row");
      if (editBtn) this.handleEditRequest(editBtn.getAttribute("data-id"));
    });
  },

  // Xử lý chuẩn bị dữ liệu khi bấm nút "Sửa"
  handleEditRequest(id) {
    this.editingId = id;
    this.popupTitle.innerText = "Chỉnh sửa ứng viên";
    const candidate = CandidateService.getById(id);
    if (candidate) {
      // Sao chép dữ liệu để so sánh thay đổi sau này
      this.originalData = JSON.parse(JSON.stringify(candidate));
      this.form.reset();
      // Đổ dữ liệu vào các ô Input trong Form thông qua Module UI
      CandidateUI.fillForm(this.form, candidate, this.avatarPreviewBox);
      this.openPopup();
    }
  },

  // Xử lý nộp Form: Quyết định gọi hàm Add hay Update
  async handleSubmit(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(this.form).entries());

    // Kiểm tra dữ liệu hợp lệ (Validation)
    if (!CandidateValidator.validate(this.form, data)) return;

    // Lấy link ảnh từ khung Preview
    const img = this.avatarPreviewBox.querySelector("img");
    if (img) data.avatar = img.src;

    // Lưu trạng thái đang sửa hay không trước khi thực thi
    const isEditing = !!this.editingId;

    const success = isEditing
      ? CandidateService.update(this.editingId, data)
      : CandidateService.add(data);

    if (success) {
      // Hiển thị thông báo Toast tương ứng với hành động
      Toast.success(
        isEditing ? "Sửa ứng viên thành công" : "Thêm ứng viên thành công"
      );
      this.closePopup();
    }
  },

  // Mở Popup chính
  openPopup() {
    this.popup.classList.remove("d-none");
    CandidateValidator.clearErrors(this.form); // Xóa các thông báo lỗi validate cũ
    setTimeout(() => this.inputName?.focus(), 150); // Tự động focus vào ô Tên
  },

  // Đóng Popup và dọn dẹp trạng thái
  closePopup() {
    this.popup.classList.add("d-none");
    this.form.reset();
    CandidateUI.resetAvatar(this.avatarPreviewBox, this.avatarInput);
    CandidateValidator.clearErrors(this.form);
    this.editingId = null;
  },

  // Kiểm tra dữ liệu đã thay đổi chưa để đưa ra cảnh báo khi đóng Popup
  handleCloseRequest() {
    // Sử dụng Module Logic để kiểm tra dữ liệu hiện tại so với ban đầu
    if (
      CandidateLogic.hasData(
        this.form,
        this.editingId,
        this.originalData,
        this.avatarPreviewBox
      )
    ) {
      this.modalClose.classList.remove("d-none"); // Hiện Modal cảnh báo
    } else {
      this.closePopup(); // Đóng luôn nếu không có dữ liệu mới
    }
  },
};
