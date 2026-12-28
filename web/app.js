"use strict";
const $ = (id) => document.getElementById(id);
const canvas = document.querySelector("canvas"),
  ctx = canvas.getContext("2d", { willReadFrequently: true });
let pixels,
  serial = 0;
function preview() {
  const k = Number($("contrast").value) / 100;
  $("level").textContent = Math.round(k * 100) + "%";
  const copy = new ImageData(
    new Uint8ClampedArray(pixels.data),
    canvas.width,
    canvas.height,
  );
  const d = copy.data;
  for (let i = 0; i < d.length; i += 4) {
    const y = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    d[i] = d[i + 1] = d[i + 2] = (y - 128) * k + 128;
  }
  ctx.putImageData(copy, 0, 0);
}
ctx.fillStyle = "#252525";
ctx.fillRect(0, 0, 520, 520);
for (let i = 0; i < 17; i++) {
  const x = 68 + i * 24,
    y = 260 + Math.sin(i / 3) * 90;
  const g = ctx.createRadialGradient(x - 45, y - 55, 8, x, y, 125);
  g.addColorStop(0, "white");
  g.addColorStop(1, "#161616");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(x, y, 52, 126, i * 0.11, 0, 2 * Math.PI);
  ctx.fill();
}
pixels = ctx.getImageData(0, 0, 520, 520);
$("contrast").oninput = preview;
$("file").onchange = async () => {
  let f = $("file").files[0];
  if (!f) return;
  const token = ++serial;
  if (f.size > 10 * 1024 * 1024) {
    $("info").textContent = "Choose a file under 10 MB.";
    return;
  }
  try {
    const img = await createImageBitmap(f);
    if (token !== serial) {
      img.close();
      return;
    }
    const ratio = Math.min(1, 1600 / Math.max(img.width, img.height));
    canvas.width = Math.max(1, Math.round(img.width * ratio));
    canvas.height = Math.max(1, Math.round(img.height * ratio));
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    img.close();
    pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
    preview();
    $("info").textContent =
      canvas.width + " × " + canvas.height + " px · Processed locally";
    $("caption").textContent = "Grayscale preview";
    $("download").disabled = false;
  } catch {
    $("info").textContent = "Choose a readable JPEG, PNG or WebP image.";
  }
};
$("download").onclick = () => {
  const link = document.createElement("a");
  link.href = canvas.toDataURL();
  link.download = "grayscale.png";
  link.click();
};
