const avatarInput = document.querySelector("[avatar-input]");
const elementAvatarPreview = document.querySelector("[avatar-preview]");
const elementAvatarLabel = document.querySelector("[avatar-label]");

if (avatarInput) {
  avatarInput.addEventListener("change", (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (elementAvatarPreview) {
          elementAvatarPreview.src = event.target.result;
          elementAvatarPreview.style.display = "block";
          elementAvatarLabel.style.display = "none";
        }
      };

      reader.readAsDataURL(file);
    }
  });
}
