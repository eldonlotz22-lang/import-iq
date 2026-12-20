// Clipboard helpers for copying vehicle and part blocks.

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

// Tries to copy a picture plus text. Browsers only allow this when the image
// can be fetched from its own site (CORS); otherwise the text alone is copied.
export async function copyPartBlock(text: string, imageUrl: string | null): Promise<"image" | "text" | "failed"> {
  if (imageUrl && typeof ClipboardItem !== "undefined") {
    try {
      const png = await imageToPng(imageUrl);
      await navigator.clipboard.write([
        new ClipboardItem({
          "image/png": png,
          "text/plain": new Blob([text], { type: "text/plain" }),
        }),
      ]);
      return "image";
    } catch {
      // fall through to text only
    }
  }
  return (await copyText(text)) ? "text" : "failed";
}

async function imageToPng(url: string): Promise<Blob> {
  const res = await fetch(url, { mode: "cors" });
  if (!res.ok) throw new Error("image fetch failed");
  const blob = await res.blob();
  const bitmap = await createImageBitmap(blob);
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no canvas");
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0);
  return await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("png failed"))), "image/png"),
  );
}
