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
