import { defaultCandidates } from "./data/candidate-data.js";
import { StorageUtils } from "./ultils/storage.js";
import { CandidateFeature } from "./features/candidate/candidate.js";
import { SidebarFeature } from "./components/sidebar.js";
import { TableManager } from "./components/table-manager.js";

// Khởi tạo dữ liệu mẫu nếu Storage trống
if (!StorageUtils.get("candidates")) {
  StorageUtils.set("candidates", defaultCandidates);
}

// Khởi tạo các thành phần giao diện
SidebarFeature.init();
CandidateFeature.init();

// Khởi tạo quản lý bảng (bao gồm phân trang và render)
TableManager.init();

// Lắng nghe sự kiện dữ liệu thay đổi để vẽ lại bảng
window.addEventListener("candidateDataChanged", () => {
  TableManager.refresh(1); // Reset về trang 1 khi có thay đổi
});
