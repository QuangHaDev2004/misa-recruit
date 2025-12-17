import { CandidateValidator } from "./validator.js";

export const CandidateUI = {
  // Điền dữ liệu vào form và xử lý lỗi gán value vào input file
  fillForm(form, data, avatarBox) {
    const fieldMapping = {
      dob: data.birthDate || data.dob,
      jobPosition: data.position || data.jobPosition,
      workDescription: data.description || data.workDescription,
      trainingPlace: data.city || data.trainingPlace,
      trainingMajor: data.major || data.trainingMajor,
      trainingLevel: data.educationLevel || data.trainingLevel,
      applyDate: data.applyDate,
    };

    const formatToInputDate = (dateStr) => {
      if (!dateStr || typeof dateStr !== "string" || !dateStr.includes("/"))
        return dateStr;
      const [day, month, year] = dateStr.split("/");
      return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
    };

    const inputs = form.querySelectorAll("input, select, textarea");
    inputs.forEach((input) => {
      if (input.type === "file") return; // FIX LỖI InvalidStateError
      const name = input.getAttribute("name");
      let val = fieldMapping[name] || data[name] || "";
      if (input.type === "date") val = formatToInputDate(val);
      input.value = val;
    });

    const DEFAULT_AVATAR = "./assets/images/avatar-account.png";
    avatarBox.innerHTML = `<img src="${
      data.avatar || DEFAULT_AVATAR
    }" style="width:100%; height:100%; object-fit:cover; border-radius:50%;">`;
  },

  resetAvatar(avatarBox, avatarInput) {
    avatarBox.innerHTML = `<span>Ảnh</span>`;
    if (avatarInput) avatarInput.value = "";
  },
};
