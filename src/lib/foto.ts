/** Reduz a selfie para 720×900 (4:5) em JPEG: leve para enviar no 4G e para o telão carregar. */
export async function prepararFoto(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((ok, falha) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = falha;
      i.src = url;
    });
    const W = 720, H = 900, alvo = W / H;
    let sw = img.naturalWidth, sh = img.naturalHeight, sx = 0, sy = 0;
    if (sw / sh > alvo) { const n = sh * alvo; sx = (sw - n) / 2; sw = n; }
    else { const n = sw / alvo; sy = (sh - n) / 2.6; sh = n; } // corte um pouco acima do centro: preserva rostos
    const c = document.createElement("canvas");
    c.width = W; c.height = H;
    c.getContext("2d")!.drawImage(img, sx, sy, sw, sh, 0, 0, W, H);
    let q = 0.8, out = c.toDataURL("image/jpeg", q);
    while (out.length > 300_000 && q > 0.4) { q -= 0.1; out = c.toDataURL("image/jpeg", q); }
    return out;
  } finally {
    URL.revokeObjectURL(url);
  }
}
