export function saveCanvasPng(canvas: HTMLCanvasElement, filename: string) {
  const data = canvas.toDataURL("image/png").split(",")[1];
  const bytes = Uint8Array.from(atob(data), (character) => character.charCodeAt(0));
  const file = new File([bytes], filename, { type: "image/png" });

  const download = () => {
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
  };

  const shareData = { files: [file] };
  if (window.matchMedia("(pointer: coarse)").matches && navigator.canShare?.(shareData)) {
    // Invoke directly from the tap so Safari keeps the user activation.
    void navigator.share(shareData).catch((error) => {
      if (error.name !== "AbortError") download();
    });
  } else {
    download();
  }
}
