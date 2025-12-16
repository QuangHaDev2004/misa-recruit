import { CandidateValidator } from "./validator.js";
import { CandidateService } from "./service.js";
import { Toast } from "../../ultils/toast.js";

export const CandidateFeature = {
    // Khởi tạo tính năng ứng viên
    init() {
        this.editingId = null; 
        this.originalData = null; // Lưu dữ liệu gốc để so sánh khi sửa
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
        
        // Modal: [0] hỏi đóng popup, [1] xác nhận xóa ứng viên
        const modals = document.querySelectorAll("#confirm-modal");
        this.modalClose = modals[0]; 
        this.modalDelete = modals[1]; 
        
        this.btnConfirmDelete = this.modalDelete?.querySelector(".btn-confirm-yes");
        this.btnConfirmClosePopup = this.modalClose?.querySelector(".btn-confirm-yes");

        this.avatarInput = document.querySelector("#candidate-avatar");
        this.avatarPreviewBox = document.querySelector(".show-image");

        this.checkAll = document.querySelector("thead .table-checkbox");
        this.btnToolbarDelete = document.querySelector(".icon-delete")?.closest(".btn-toolbar");
    },

    // Đăng ký các sự kiện tương tác
    bindEvents() {
        this.btnOpen.onclick = () => {
            this.editingId = null; 
            this.originalData = null; 
            this.popupTitle.innerText = "Thêm ứng viên";
            this.openPopup();
        };

        this.form.onsubmit = (e) => this.handleSubmit(e);
        this.avatarInput.onchange = (e) => this.handleAvatarChange(e);

        // Gán sự kiện cho icon X và nút Hủy của Popup chính
        const closeIcons = this.popup.querySelectorAll(".icon-closed");
        closeIcons.forEach(icon => icon.onclick = () => this.handleCloseRequest());
        
        const btnCancel = document.querySelector("#btn-cancel-popup");
        if (btnCancel) btnCancel.onclick = () => this.handleCloseRequest();

        if (this.checkAll) {
            this.checkAll.onchange = (e) => {
                const rowCheckboxes = document.querySelectorAll(".table tbody .table-checkbox");
                rowCheckboxes.forEach(cb => cb.checked = e.target.checked);
            };
        }

        if (this.btnToolbarDelete) {
            this.btnToolbarDelete.onclick = () => this.handleBulkDeleteRequest();
        }

        // Đóng các modal thông báo khi bấm Không/X
        document.querySelectorAll(".btn-confirm-no, #confirm-modal .icon-closed").forEach(btn => {
            btn.onclick = (e) => {
                e.currentTarget.closest(".popup-container").classList.add("d-none");
            };
        });

        // Nút "Có" trong modal hỏi đóng popup
        if (this.btnConfirmClosePopup) {
            this.btnConfirmClosePopup.onclick = () => {
                this.modalClose.classList.add("d-none");
                this.closePopup();
            };
        }
    },

    // Thực thi xóa hàng loạt
    handleBulkDeleteRequest() {
        const selectedCbs = document.querySelectorAll(".table tbody .table-checkbox:checked");
        const ids = Array.from(selectedCbs).map(cb => cb.value);

        if (ids.length === 0) {
            alert("Vui lòng chọn ít nhất một ứng viên để xóa");
            return;
        }

        this.modalDelete.classList.remove("d-none");

        this.btnConfirmDelete.onclick = () => {
            if (CandidateService.deleteMany(ids)) {
                this.modalDelete.classList.add("d-none");
                if (this.checkAll) this.checkAll.checked = false;
                Toast.success("Xóa ứng viên thành công"); // THÔNG BÁO XÓA
            }
        };
    },

    // Lắng nghe click hàng bảng (Sửa)
    bindTableEvents() {
        const tableBody = document.querySelector(".table tbody");
        if (!tableBody) return;
        tableBody.addEventListener("click", (e) => {
            const editBtn = e.target.closest(".btn-edit-row");
            if (editBtn) this.handleEditRequest(editBtn.getAttribute("data-id"));
        });
    },

    // Chuẩn bị dữ liệu để Chỉnh sửa
    handleEditRequest(id) {
        this.editingId = id; 
        this.popupTitle.innerText = "Chỉnh sửa ứng viên";
        const candidate = CandidateService.getById(id);
        if (candidate) {
            this.originalData = JSON.parse(JSON.stringify(candidate)); // Lưu bản sao để so sánh sau này
            this.form.reset(); 
            this.fillForm(candidate); 
            this.openPopup();
        }
    },

    // Điền dữ liệu và FIX LỖI InvalidStateError
    fillForm(data) {
        const fieldMapping = {
            'dob': data.birthDate || data.dob,
            'jobPosition': data.position || data.jobPosition,
            'workDescription': data.description || data.workDescription,
            'trainingPlace': data.city || data.trainingPlace,
            'trainingMajor': data.major || data.trainingMajor,
            'trainingLevel': data.educationLevel || data.trainingLevel,
            'applyDate': data.applyDate 
        };

        const formatToInputDate = (dateStr) => {
            if (!dateStr || typeof dateStr !== 'string' || !dateStr.includes('/')) return dateStr;
            const [day, month, year] = dateStr.split('/');
            return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
        };

        // Gán dữ liệu vào input (Bỏ qua input type file)
        const inputs = this.form.querySelectorAll("input, select, textarea");
        inputs.forEach(input => {
            if (input.type === 'file') return; // Không gán value cho ô chọn file
            
            const name = input.getAttribute("name");
            let val = fieldMapping[name] || data[name] || "";
            
            if (input.type === 'date') val = formatToInputDate(val);
            input.value = val;
        });

        const DEFAULT_AVATAR = "./assets/images/avatar-account.png";
        this.avatarPreviewBox.innerHTML = `<img src="${data.avatar || DEFAULT_AVATAR}" style="width:100%; height:100%; object-fit:cover; border-radius:50%;">`;
    },

    // Thu thập dữ liệu Form và gọi Service để Lưu (Thêm/Sửa)
    async handleSubmit(e) {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(this.form).entries());
        if (!CandidateValidator.validate(this.form, data)) return;

        const imgElement = this.avatarPreviewBox.querySelector("img");
        if (imgElement) data.avatar = imgElement.src;

        if (this.editingId) {
            // TRƯỜNG HỢP SỬA
            if (CandidateService.update(this.editingId, data)) {
                this.closePopup();
                Toast.success("Sửa thông tin thành công"); // THÔNG BÁO SỬA
            }
        } else {
            // TRƯỜNG HỢP THÊM MỚI
            if (CandidateService.add(data)) {
                this.closePopup();
                Toast.success("Thêm ứng viên thành công"); // THÔNG BÁO THÊM
            }
        }
    },

    handleAvatarChange(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (ev) => {
                this.avatarPreviewBox.innerHTML = `<img src="${ev.target.result}" style="width:100%; height:100%; object-fit:cover; border-radius:50%;">`;
            };
            reader.readAsDataURL(file);
        }
    },

    openPopup() {
        this.popup.classList.remove("d-none");
        CandidateValidator.clearErrors(this.form); 
        setTimeout(() => this.inputName?.focus(), 150);
    },

    closePopup() {
        this.popup.classList.add("d-none");
        this.form.reset();
        this.resetAvatarPreview(); 
        CandidateValidator.clearErrors(this.form);
        this.editingId = null;
        this.originalData = null;
    },

    // Kiểm tra dữ liệu thay đổi để hiện cảnh báo
    handleCloseRequest() {
        if (this.hasData()) {
            this.modalClose.classList.remove("d-none");
        } else {
            this.closePopup();
        }
    },

    resetAvatarPreview() {
        const DEFAULT_AVATAR = "./assets/images/avatar-account.png";
        this.avatarPreviewBox.innerHTML = `<span>Ảnh</span>`;
        if (this.avatarInput) this.avatarInput.value = ""; 
    },

    // Logic kiểm tra dữ liệu thay đổi chuẩn xác cho cả Thêm và Sửa
    hasData() {
        const formData = new FormData(this.form);
        const currentData = Object.fromEntries(formData.entries());

        // Trường hợp: ĐANG SỬA (So sánh với dữ liệu cũ)
        if (this.editingId && this.originalData) {
            // Kiểm tra ảnh thay đổi
            const currentImg = this.avatarPreviewBox.querySelector("img")?.src;
            if (currentImg && currentImg !== this.originalData.avatar) return true;

            // Kiểm tra các trường text/select
            for (let key in currentData) {
                if (key === "avatarFile") continue;
                
                // Lấy giá trị gốc (cần check mapping vì tên field có thể khác nhau)
                const mapping = {
                    'dob': 'birthDate', 'jobPosition': 'position', 
                    'workDescription': 'description', 'trainingPlace': 'city',
                    'trainingMajor': 'major', 'trainingLevel': 'educationLevel'
                };
                const originalKey = mapping[key] || key;
                if (currentData[key] !== (this.originalData[originalKey] || "")) return true;
            }
            return false;
        }

        // Trường hợp: THÊM MỚI (Kiểm tra có nhập gì chưa)
        for (let [key, value] of formData.entries()) {
            if (key === "gender" || key === "avatarFile") continue;
            if (typeof value === "string" && value.trim() !== "") return true;
        }
        if (this.avatarPreviewBox.querySelector("img")) return true;

        return false;
    }
};