import { defaultCandidates } from "./data/candidate-data.js";
import { StorageUtils } from "./ultils/storage.js";
import { paginate } from "./ultils/pagination.js";

// 1. Check for data in LocalStorage using Utils
const existsData = StorageUtils.get("candidates");
if (!existsData) {
  // If it doesn't exist, save the sample data using Utils (auto-stringify)
  StorageUtils.set("candidates", defaultCandidates);
}

const candidates = StorageUtils.get("candidates");

let currentPage = 1;
let recordsPerPage = 15;

const elementBodyTable = document.querySelector(".table tbody");
const elementTotalRecord = document.querySelector(".total-record b");
const paginationSelect = document.querySelector(".pagination-select");
const prevButton = document.querySelector(".pagination-info .icon-left");
const nextButton = document.querySelector(".pagination-info .icon-right");
const paginationInfo = document.querySelector(".pagination-info .mr-4");

function renderTable() {
  const paginatedData = paginate(candidates, currentPage, recordsPerPage);

  const htmlArray = paginatedData.data.map((item) => {
    return `
      <tr>
        <td>
          <input
            type="checkbox"
            name=""
            id=""
            class="table-checkbox"
          />
        </td>
        <td>
          <div
            class="table-name display-flex align-items-center gap-2"
          >
            <div class="avatar">
              <img
                src="https://amisapp.misa.vn/recruitment/APIS/g1/RecruitmentAPI/api/Avatar/77b8feac-dfe5-4b47-b1ff-ac9a2eaced5a/LT0YJBOP.jpg?avatarID=598352&width=64&height=64&v=33fff6e7-d903-4c31-8f7e-0f302cdba31c"
                alt=""
                class="avatar-image"
              />
            </div>
            <div class="">${item.name}</div>
          </div>
        </td>
        <td>
          <div class="">${item.phone}</div>
        </td>
        <td>
          <div class="">${item.email}</div>
        </td>
        <td>
          <div class="">${item.birthDate}</div>
        </td>
        <td>
          <div class="">${item.gender}</div>
        </td>
        <td>
          <div class="">${item.address}</div>
        </td>
        <td>${item.educationLevel}</td>
        <td>${item.city}</td>
        <td>${item.major}</td>
        <td>${item.applyDate}</td>
        <td>${item.position}</td>
        <td>${item.description}</td>
      </tr>
    `;
  });

  elementBodyTable.innerHTML = htmlArray.join("");
  elementTotalRecord.innerHTML = candidates.length;
  
  const firstRecord = (currentPage - 1) * recordsPerPage + 1;
  const lastRecord = firstRecord + paginatedData.data.length - 1;
  paginationInfo.textContent = `${firstRecord} - ${lastRecord} bản ghi`;


  prevButton.style.opacity = paginatedData.prePage ? 1 : 0.5;
  nextButton.style.opacity = paginatedData.nextPage ? 1 : 0.5;
}


prevButton.addEventListener("click", () => {
  if (currentPage > 1) {
    currentPage--;
    renderTable();
  }
});

nextButton.addEventListener("click", () => {
    const totalPages = Math.ceil(candidates.length / recordsPerPage);
    if(currentPage < totalPages) {
        currentPage++;
        renderTable();
    }
});

paginationSelect.addEventListener("change", (e) => {
  recordsPerPage = parseInt(e.target.value);
  currentPage = 1;
  renderTable();
});

renderTable();

// Toggle Sidebar
const btnCollapse = document.querySelector(".btn-collapse");
const sidebar = document.querySelector(".sidebar");
const main = document.querySelector(".main");

const initialSidebar = () => {
  const isCollapsed = StorageUtils.get("sidebar-collapsed") === true;

  if (isCollapsed) {
    sidebar.classList.add("collapsed");
    main.classList.add("collapsed");
  }
};

btnCollapse.addEventListener("click", () => {
  sidebar.classList.toggle("collapsed");
  main.classList.toggle("collapsed");

  const isCollapsed = sidebar.classList.contains("collapsed");
  isCollapsed
    ? StorageUtils.set("sidebar-collapsed", isCollapsed)
    : StorageUtils.remove("sidebar-collapsed");
});

initialSidebar();

//
let total = 0;
function calculate(){
  for(let i = 0; i < 1000; i++){
    console.log(i);
    total += i;
  }
  afterCalcualte(total);
}
function afterCalcualte(total) {
  console.log(total);
}
calculate();
