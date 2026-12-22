function ease(time: number, start: number, end: number) {
  const t = Math.max(0, Math.min(1, (time - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

export async function playPreloader() {
  const loader = document.getElementById("app-loader");
  if (!loader) return;
  const source = loader.querySelector("img")!;
  const ctx = loader.querySelector("canvas")!.getContext("2d");
  if (!ctx || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    loader.remove();
    return;
  }

  try {
    await source.decode();
  } catch {
    loader.remove();
    return;
  }

  // Key out the black matte once. Preserve the original opaque colours and
  // undo black blending along antialiased edges before compositing on navy.
  const logo = document.createElement("canvas");
  logo.width = source.naturalWidth;
  logo.height = source.naturalHeight;
  const artwork = logo.getContext("2d")!;
  artwork.drawImage(source, 0, 0);
  const pixels = artwork.getImageData(0, 0, logo.width, logo.height);
  const rgba = pixels.data;
  for (let i = 0; i < rgba.length; i += 4) {
    const peak = Math.max(rgba[i], rgba[i + 1], rgba[i + 2]);
    if (peak < 35) {
      rgba[i + 3] = 0;
    } else if (peak < 200) {
      const alpha = peak / 200;
      rgba[i + 3] = 255 * alpha;
      for (let channel = i; channel < i + 3; channel++) rgba[channel] /= alpha;
    }
  }
  artwork.putImageData(pixels, 0, 0);

  // Centre the visible artwork, excluding the uneven margins of the reference.
  ctx.translate(-73, -25);
  const flask = new Path2D(
    "M84 113 L123 100 L184 260 A134 134 0 1 0 276 225 L215 66 L261 49"
  );
  const liquid = document.createElement("canvas");
  liquid.width = logo.width;
  liquid.height = logo.height;
  const layer = liquid.getContext("2d")!;
  layer.clip(new Path2D("M164 318 H295 V278 H353 L385 321 V413 L333 469 H210 L164 412 Z"));
  layer.drawImage(logo, 0, 0);

  function drawLiquid(c: CanvasRenderingContext2D, time: number) {
    const rise = ease(time, 740, 1710);
    if (!rise) return;
    const amplitude = 13 * (1 - ease(time, 1550, 2630));
    // Stretch each column from the curved base to keep the bottom still.
    for (let x = 164; x < 385; x++) {
      const bottom = 359 + Math.sqrt(Math.max(0, 108 ** 2 - (x - 274) ** 2));
      const wave = Math.sin(x * 0.037 - time * 0.007)
        + 0.32 * Math.sin(x * 0.061 + time * 0.005);
      // Delay the sides until the liquid reaches the wider part of the bulb.
      const depth = Math.max(0, bottom - 467 + 189 * rise);
      const height = Math.min(rise, depth / (bottom - 278)) * (bottom - 278 + amplitude * wave);
      if (height <= 0) continue;
      c.drawImage(liquid, x, 278, 1, bottom - 278, x, bottom - height, 1, height);
    }
  }

  function bubble(c: CanvasRenderingContext2D, x: number, y: number, radius: number,
                  progress: number, drift: number) {
    if (!progress) return;
    const float = Math.sin(Math.PI * progress);
    const scale = 0.52 + 0.48 * progress + 0.09 * float;
    c.save();
    c.globalAlpha = ease(progress, 0, 0.28);
    c.translate(x + drift * float, y + 55 * (1 - progress) - 4 * Math.sin(2 * Math.PI * progress));
    c.scale(scale, scale);
    c.drawImage(logo, x - radius, y - radius, radius * 2, radius * 2,
      -radius, -radius, radius * 2, radius * 2);
    c.restore();
  }

  const start = performance.now();
  const frame = (now: number) => {
    const time = now - start;
    ctx.clearRect(0, 0, logo.width, logo.height);
    if (time >= 2830) {
      ctx.drawImage(logo, 0, 0);
      loader.querySelector(".loader-caption")?.animate(
        { opacity: [0, 1], transform: ["translateY(5px)", "translateY(0)"] },
        { duration: 300, easing: "ease-out", fill: "forwards" },
      );
      const fade = loader.animate({ opacity: [1, 0] }, {
        delay: 750, duration: 410, easing: "ease-in-out", fill: "forwards",
      });
      fade.onfinish = () => loader.remove();
      return;
    }

    const c = ctx;
    c.save();
    c.lineWidth = 32;
    c.setLineDash([1150 * ease(time, 50, 1320), 1200]);
    c.stroke(flask);
    c.globalCompositeOperation = "source-in";
    c.drawImage(logo, 0, 0);
    c.restore();

    drawLiquid(c, time);
    bubble(c, 223, 248, 18, ease(time, 1310, 2210), -6);
    bubble(c, 267, 281, 24, ease(time, 1550, 2490), 7);

    const label = ease(time, 2180, 2830);
    c.save();
    c.globalAlpha = label;
    c.drawImage(logo, 0, 512, 495, 90, 0, 512 + 21 * (1 - label), 495, 90);
    c.restore();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
