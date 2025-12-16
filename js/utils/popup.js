const btnCreate = document.querySelector("[btn-create]");
const btnClose = document.querySelector("[btn-close]");
const popup = document.querySelector(".popup-wrapper");

if (btnCreate) {
  btnCreate.addEventListener("click", () => {
    popup.classList.add("open");
  });
}

if (btnClose) {
  btnClose.addEventListener("click", () => {
    popup.classList.remove("open");
  });
}
