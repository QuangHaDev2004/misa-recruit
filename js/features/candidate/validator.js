export const CandidateValidator = {
    // Hàm hiển thị lỗi đỏ dưới input
    showError(form, inputName, message) {
        const input = form.querySelector(`[name="${inputName}"]`);
        if (!input) return;

        input.classList.add("is-invalid");
        const span = document.createElement("span");
        span.className = "error-text color-red fz-14"; 
        span.innerText = message;
        
        // Chèn vào container chứa input
        input.parentNode.appendChild(span);
    },

    clearErrors(form) {
        form.querySelectorAll(".error-text").forEach(el => el.remove());
        form.querySelectorAll(".is-invalid").forEach(el => el.classList.remove("is-invalid"));
    },

    /**
     * Validate kỹ thuật sâu
     */
    validate(form, data) {
        this.clearErrors(form);
        let isValid = true;

        // 1. Validate Họ và tên (Bắt buộc, không quá ngắn)
        if (!data.name?.trim()) {
            this.showError(form, "name", "Họ và tên không được để trống.");
            isValid = false;
        } else if (data.name.trim().length < 2) {
            this.showError(form, "name", "Họ và tên phải có ít nhất 2 ký tự.");
            isValid = false;
        }

        // 2. Validate Email (Định dạng RFC chuẩn)
        const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        if (!data.email?.trim()) {
            this.showError(form, "email", "Email không được để trống.");
            isValid = false;
        } else if (!emailRegex.test(data.email)) {
            this.showError(form, "email", "Email không đúng định dạng");
            isValid = false;
        }

        // 3. Validate Số điện thoại (Đầu số VN: 03, 05, 07, 08, 09)
        const phoneRegex = /^(0|84)(3|5|7|8|9)([0-9]{8})$/;
        if (!data.phone?.trim()) {
            this.showError(form, "phone", "Số điện thoại không được để trống.");
            isValid = false;
        } else if (!phoneRegex.test(data.phone.replace(/\s/g, ""))) {
            this.showError(form, "phone", "Số điện thoại không hợp lệ");
            isValid = false;
        }

        // 4. Validate Ngày ứng tuyển (Không được để trống)
        if (!data.applyDate) {
            this.showError(form, "applyDate", "Vui lòng chọn ngày ứng tuyển.");
            isValid = false;
        }

        // 5. Validate Ngày sinh (Nếu có nhập thì không được lớn hơn ngày hiện tại)
        if (data.dob) {
            const birthDate = new Date(data.dob);
            const today = new Date();
            if (birthDate > today) {
                this.showError(form, "dob", "Ngày sinh không được lớn hơn ngày hiện tại.");
                isValid = false;
            }
        }

        return isValid;
    }
};