$(document).ready(function () {
  medium_zoom = mediumZoom("[data-zoomable]", {
    background: getComputedStyle(document.documentElement).getPropertyValue("--global-bg-color") + "ee",
  });

  medium_zoom.on("open", async ({ target }) => {
    if (!target.dataset.zoomPreview || target.currentSrc === target.src) return;

    // medium-zoom fires "open" just before it appends the thumbnail clone.
    await Promise.resolve();
    const zoomed = document.querySelector("body > img.medium-zoom-image--opened");
    if (!zoomed) return;

    // Fit the viewport immediately, without the thumbnail's natural-size limit.
    const rect = target.getBoundingClientRect();
    const { clientWidth, clientHeight } = document.documentElement;
    const scale = Math.min(clientWidth / rect.width, clientHeight / rect.height);
    const dx = (clientWidth - rect.width) / 2 - rect.left;
    const dy = (clientHeight - rect.height) / 2 - rect.top;
    zoomed.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${scale})`;

    const previewUrl = new URL(target.dataset.zoomPreview, document.baseURI).href;
    if (target.currentSrc === previewUrl) return;

    const opened = new Promise((resolve) => target.addEventListener("medium-zoom:opened", resolve, { once: true }));
    const preview = new Image();
    target.addEventListener(
      "medium-zoom:close",
      () => {
        preview.remove();
        preview.removeAttribute("src");
      },
      { once: true }
    );

    preview.src = previewUrl;
    try {
      await Promise.all([preview.decode(), opened]);
    } catch (error) {
      // Keep the thumbnail if the WebP request fails or is cancelled.
      return;
    }
    if (!preview.hasAttribute("src")) return;

    // Reuse the decoded WebP and leave clicks and closing to medium-zoom.
    preview.className = zoomed.className;
    preview.style.cssText = zoomed.style.cssText;
    preview.style.pointerEvents = "none";
    preview.alt = "";
    zoomed.after(preview);
  });
});
