import { formatDate } from "../ultils/format.js";

export function renderCandidateTable(container, data) {
  const DEFAULT_AVATAR = "./assets/images/avatar-account.png";

  container.innerHTML = data
    .map((item) => {
      const avatarSrc = item.avatar || DEFAULT_AVATAR;

      return `
            <tr>
                <td><input type="checkbox" class="table-checkbox" value="${
                  item.id
                }" /></td>
                <td>
                    <div class="table-name display-flex align-items-center gap-2">
                        <div class="avatar">
                            <img src="${avatarSrc}" class="avatar-image" alt="avatar" onerror="this.src='${DEFAULT_AVATAR}'"/>
                        </div>
                        <div>${item.name}</div>
                    </div>
                </td>
                <td>${item.phone}</td>
                <td>${item.email}</td>
                <td>${formatDate(item.birthDate || item.dob || "")}</td>
                <td>${item.gender || ""}</td>
                <td>${item.address || ""}</td>
                <td>${item.educationLevel || item.trainingLevel || ""}</td>
                <td>${item.city || item.trainingPlace || ""}</td>
                <td>${item.major || item.trainingMajor || ""}</td>
                <td>${formatDate(item.applyDate || "")}</td>
                <td>${item.position || item.jobPosition || ""}</td>
                <td>${item.description || item.workDescription || ""}</td>
                <td class="sticky-col">
                    <div class="icon icon-edit btn-edit-row" data-id="${
                      item.id
                    }"></div>
                </td>
            </tr>
        `;
    })
    .join("");
}
