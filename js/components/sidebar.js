import { StorageUtils } from "../ultils/storage.js";

export const SidebarFeature = {
    init() {
        const btnCollapse = document.querySelector(".btn-collapse");
        const sidebar = document.querySelector(".sidebar");
        const main = document.querySelector(".main");

        if (StorageUtils.get("sidebar-collapsed")) {
            sidebar.classList.add("collapsed");
            main.classList.add("collapsed");
        }

        btnCollapse?.addEventListener("click", () => {
            sidebar.classList.toggle("collapsed");
            main.classList.toggle("collapsed");
            StorageUtils.set("sidebar-collapsed", sidebar.classList.contains("collapsed"));
        });
    }
};