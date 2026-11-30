const status = document.querySelector("#copy-status");
const lightbox = document.querySelector(".lightbox");
const enlargedImage = lightbox.querySelector("img");
let statusTimer;

function announce(message) {
  clearTimeout(statusTimer);
  status.textContent = message;
  statusTimer = setTimeout(() => { status.textContent = ""; }, 3200);
}

function copyWithSelection(value) {
  const field = document.createElement("textarea");
  const focus = document.activeElement;
  field.value = value;
  field.readOnly = true;
  field.style.cssText = "position:fixed;left:-9999px;top:0";
  document.body.append(field);
  field.select();
  try {
    return document.execCommand("copy");
  } finally {
    field.remove();
    focus?.focus({ preventScroll: true });
  }
}

document.querySelectorAll("[data-copy]").forEach((button) => {
  const source = document.getElementById(button.dataset.copy);
  button.addEventListener("click", async () => {
    try {
      if (navigator.clipboard?.writeText) {
        try {
          await navigator.clipboard.writeText(source.textContent);
          announce("Скопировано");
          return;
        } catch {
          // Browsers may decline clipboard access in a local preview.
        }
      }
      if (copyWithSelection(source.textContent)) {
        announce("Скопировано");
        return;
      }
    } catch {
      // The full text remains available for manual copying.
    }
    const details = source.closest("details");
    if (details) details.open = true;
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(source);
    selection.removeAllRanges();
    selection.addRange(range);
    announce("Текст выделен. Скопируй его вручную.");
  });
});

document.querySelectorAll("a.zoom").forEach((link) => {
  link.addEventListener("click", (event) => {
    if (!lightbox.showModal || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    enlargedImage.src = link.href;
    enlargedImage.alt = link.querySelector("img").alt;
    lightbox.showModal();
  });
});

lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) lightbox.close();
});
