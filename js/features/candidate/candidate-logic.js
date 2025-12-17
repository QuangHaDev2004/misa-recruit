export const CandidateLogic = {
  // Logic kiểm tra dữ liệu thay đổi chuẩn xác cho cả Thêm và Sửa
  hasData(form, editingId, originalData, avatarBox) {
    const formData = new FormData(form);
    const currentData = Object.fromEntries(formData.entries());

    // Trường hợp: ĐANG SỬA
    if (editingId && originalData) {
      const currentImg = avatarBox.querySelector("img")?.src;
      if (currentImg && currentImg !== originalData.avatar) return true;

      const mapping = {
        dob: "birthDate",
        jobPosition: "position",
        workDescription: "description",
        trainingPlace: "city",
        trainingMajor: "major",
        trainingLevel: "educationLevel",
      };

      for (let key in currentData) {
        if (key === "avatarFile") continue;
        const originalKey = mapping[key] || key;
        if (currentData[key] !== (originalData[originalKey] || "")) return true;
      }
      return false;
    }

    // Trường hợp: THÊM MỚI
    for (let [key, value] of formData.entries()) {
      if (key === "gender" || key === "avatarFile") continue;
      if (typeof value === "string" && value.trim() !== "") return true;
    }
    if (avatarBox.querySelector("img")) return true;

    return false;
  },
};
