import { StorageUtils } from "../../ultils/storage.js";

export const CandidateService = {
    /**
     * Lấy toàn bộ danh sách ứng viên từ LocalStorage
     */
    getAll() {
        return StorageUtils.get("candidates") || [];
    },

    /**
     * Thêm mới một ứng viên
     */
    add(candidate) {
        const candidates = this.getAll();
        // Loại bỏ object File thô để tránh lỗi khi lưu JSON
        const { avatarFile, ...cleanData } = candidate;
        
        const newEntry = { 
            id: Date.now(), 
            ...cleanData, 
            createdAt: new Date().toISOString() 
        };
        
        candidates.unshift(newEntry); // Thêm vào đầu danh sách
        StorageUtils.set("candidates", candidates);
        
        // Báo hiệu cho các component khác (như main.js) cập nhật lại giao diện
        window.dispatchEvent(new CustomEvent("candidateDataChanged"));
        return true;
    },

    /**
     * Cập nhật thông tin ứng viên đã tồn tại theo ID
     */
    update(id, updatedData) {
        const candidates = this.getAll();
        const index = candidates.findIndex(c => c.id == id);
        
        if (index !== -1) {
            // Hợp nhất dữ liệu cũ và mới, giữ nguyên ID và ngày tạo
            candidates[index] = { ...candidates[index], ...updatedData };
            StorageUtils.set("candidates", candidates);
            
            // Phát sự kiện để bảng load lại dòng vừa sửa
            window.dispatchEvent(new CustomEvent("candidateDataChanged"));
            return true;
        }
        return false;
    },

    /**
     * XÓA ỨNG VIÊN THEO ID
     */
    delete(id) {
        const candidates = this.getAll();
        // Lọc bỏ ứng viên có ID trùng với id truyền vào
        const newCandidates = candidates.filter(c => c.id != id);
        
        if (candidates.length !== newCandidates.length) {
            StorageUtils.set("candidates", newCandidates);
            
            // Báo hiệu để bảng cập nhật (mất đi 1 dòng)
            window.dispatchEvent(new CustomEvent("candidateDataChanged"));
            return true;
        }
        return false;
    },

    deleteMany(ids) {
        const candidates = this.getAll();
        // Lọc bỏ những ứng viên có ID nằm trong danh sách ids (ép kiểu string để so khớp)
        const newCandidates = candidates.filter(c => !ids.includes(String(c.id)));
        StorageUtils.set("candidates", newCandidates);
        
        // Phát sự kiện để main.js vẽ lại bảng
        window.dispatchEvent(new CustomEvent("candidateDataChanged"));
        return true;
    },

    /**
     * Tìm kiếm một ứng viên cụ thể theo ID
     */
    getById(id) {
        return this.getAll().find(c => c.id == id);
    }
};