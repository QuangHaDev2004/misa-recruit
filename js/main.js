import { defaultCandidates } from "./data/candidate-data.js";
import { StorageUtils } from "./ultils/storage.js";
import { paginate } from "./ultils/pagination.js";
import { CandidateFeature } from "./features/candidate.js";
import { SidebarFeature } from "./components/sidebar.js";
import { renderCandidateTable } from "./components/table.js";
import { PaginationComponent } from "./components/pagination.js";

if (!StorageUtils.get("candidates")) StorageUtils.set("candidates", defaultCandidates);

let state = { currentPage: 1, recordsPerPage: 15 };
const ui = {
    body: document.querySelector(".table tbody"),
    totalRecord: document.querySelector(".total-record b"),
    select: document.querySelector(".pagination-select"),
    prev: document.querySelector(".pagination-info .icon-left"),
    next: document.querySelector(".pagination-info .icon-right"),
    info: document.querySelector(".pagination-info .mr-4")
};

function refresh() {
    const all = StorageUtils.get("candidates") || [];
    const paged = paginate(all, state.currentPage, state.recordsPerPage);
    
    renderCandidateTable(ui.body, paged.data);
    PaginationComponent.update({ 
        totalRecord: ui.totalRecord, paginationInfo: ui.info, 
        prevButton: ui.prev, nextButton: ui.next 
    }, { total: all.length, current: state.currentPage, limit: state.recordsPerPage, count: paged.data.length });
}

ui.prev.onclick = () => { if (state.currentPage > 1) { state.currentPage--; refresh(); } };
ui.next.onclick = () => { if (state.currentPage < Math.ceil((StorageUtils.get("candidates") || []).length / state.recordsPerPage)) { state.currentPage++; refresh(); } };
ui.select.onchange = (e) => { state.recordsPerPage = +e.target.value; state.currentPage = 1; refresh(); };
window.oncandidateDataChanged = () => { state.currentPage = 1; refresh(); };

SidebarFeature.init();
CandidateFeature.init();
refresh();