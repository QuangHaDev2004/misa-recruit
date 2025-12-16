import { StorageUtils } from "../ultils/storage.js";

export const CandidateFeature = {
    init() {
        this.cacheDOM();
        if (this.btnOpen && this.popup) {
            this.bindEvents();
        }
    },

    cacheDOM() {
        this.btnOpen = document.querySelector("#btn-add-candidate");
        this.popup = document.querySelector("#add-candidate-popup");
        this.form = document.querySelector("#candidate-form");
        this.inputName = document.querySelector("#candidate-name");
        this.btnCloseHeader = document.querySelector("#btn-close-popup");
        this.btnCancelFooter = document.querySelector("#btn-cancel-popup");
    },

    bindEvents() {
        this.btnOpen.onclick = () => this.openPopup();
        this.btnCloseHeader.onclick = () => this.handleClose();
        this.btnCancelFooter.onclick = () => this.handleClose();
        this.popup.onclick = (e) => { if (e.target === this.popup) this.handleClose(); };
        this.form.onsubmit = (e) => this.handleSubmit(e);
    },

    /**
     * HÀM HIỂN THỊ LỖI DƯỚI INPUT
     */
    showError(inputName, message) {
        const inputElement = this.form.querySelector(`[name="${inputName}"]`);
        if (!inputElement) return;

        // Thêm class đỏ cho input
        inputElement.classList.add("is-invalid");

        // Tạo thẻ span chứa lỗi
        const errorSpan = document.createElement("span");
        errorSpan.className = "error-text";
        errorSpan.innerText = message;

        // Chèn vào ngay sau input (trong container)
        inputElement.parentNode.appendChild(errorSpan);
    },

    /**
     * XÓA TẤT CẢ LỖI TRƯỚC KHI VALIDATE LẠI
     */
    clearErrors() {
        this.form.querySelectorAll(".error-text").forEach(el => el.remove());
        this.form.querySelectorAll(".is-invalid").forEach(el => el.classList.remove("is-invalid"));
    },

    /**
     * HÀM VALIDATE CHUẨN CHỈ
     */
    validate(data) {
        this.clearErrors();
        let isValid = true;

        if (!data.name?.trim()) {
            this.showError("name", "Họ và tên không được để trống");
            isValid = false;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!data.email?.trim()) {
            this.showError("email", "Email không được để trống");
            isValid = false;
        } else if (!emailRegex.test(data.email)) {
            this.showError("email", "Email không đúng định dạng");
            isValid = false;
        }

        const phoneRegex = /^(0|84)(3|5|7|8|9)([0-9]{8})$/;
        if (!data.phone?.trim()) {
            this.showError("phone", "Số điện thoại không được để trống");
            isValid = false;
        } else if (!phoneRegex.test(data.phone)) {
            this.showError("phone", "Số điện thoại không đúng");
            isValid = false;
        }

        if (!data.applyDate) {
            this.showError("applyDate", "Ngày ứng tuyển không được để trống");
            isValid = false;
        }

        return isValid;
    },

    /**
     * HÀM THÊM MỚI RIÊNG BIỆT
     */
    addCandidate(candidate) {
        const candidates = StorageUtils.get("candidates") || [];
        const newEntry = {
            id: Date.now(),
            ...candidate,
            createdAt: new Date().toISOString()
        };
        candidates.unshift(newEntry);
        StorageUtils.set("candidates", candidates);
        
        // Báo cho main.js vẽ lại bảng
        window.dispatchEvent(new CustomEvent("candidateDataChanged"));
    },

    handleSubmit(e) {
        e.preventDefault();
        const formData = new FormData(this.form);
        
        // Convert FormData to Object
        const data = Object.fromEntries(formData.entries());

        // 1. Validate
        if (!this.validate(data)) return;

        // 2. Nếu OK thì Add
        this.addCandidate(data);
        this.closePopup();
    },

    openPopup() {
        this.popup.classList.remove("d-none");
        this.clearErrors();
        setTimeout(() => this.inputName?.focus(), 100);
    },

    handleClose() {
        if (this.hasData()) {
            if (!confirm("Thông tin đã nhập chưa được lưu. Bạn có chắc muốn thoát?")) return;
        }
        this.closePopup();
    },

    closePopup() {
        this.popup.classList.add("d-none");
        this.form.reset();
        this.clearErrors();
    },

    hasData() {
        const formData = new FormData(this.form);
        for (let [key, value] of formData.entries()) {
            if (value instanceof File && value.size > 0) return true;
            if (typeof value === "string" && value.trim() !== "" && key !== "gender") return true;
        }
        return false;
    }
};