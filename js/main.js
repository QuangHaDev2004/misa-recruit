import { defaultCandidates } from "./candidate-data.js";

const existsData = localStorage.getItem("cadidates");
if (!existsData) {
  localStorage.setItem("cadidates", JSON.stringify(defaultCandidates));
}

const cadidates = JSON.parse(localStorage.getItem("cadidates"));

let htmlArray = [];
htmlArray = cadidates.map((item) => {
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

const elementBodyTable = document.querySelector(".table tbody");
elementBodyTable.innerHTML = htmlArray.join("");

const elementTotalRecord = document.querySelector(".total-record b");
elementTotalRecord.innerHTML = cadidates.length;

// Toggle Sidebar
const btnCollapse = document.querySelector(".btn-collapse");
const sidebar = document.querySelector(".sidebar");
const main = document.querySelector(".main");

const initialSidebar = () => {
  const isCollapsed =
    JSON.parse(localStorage.getItem("sidebar-collapsed")) === true;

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
    ? localStorage.setItem("sidebar-collapsed", isCollapsed)
    : localStorage.removeItem("sidebar-collapsed");
});

initialSidebar();
