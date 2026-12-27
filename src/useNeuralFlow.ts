import { useEffect, type RefObject } from "react";

const period = 2900;
const travel = 2080;
const dwell = 420;
const colors = ["#4fffa8", "#43efff", "#a68aff", "#55efff"];

type Neuron = { x: number; y: number; time: number; color: string };
type Link = { from: Neuron; to: Neuron; weight: number };

// Use the rendered grid so a wrapped row on a narrow screen has the right ports.
function ports(layer: HTMLElement, bottom: boolean) {
  const nodes = Array.from(layer.querySelectorAll<HTMLElement>(".nn-node"));
  if (!nodes.length) return [0.5];
  const row = bottom ? nodes[nodes.length - 1] : nodes[0];
  const bounds = layer.getBoundingClientRect();
  return nodes.filter(node => node.offsetTop === row.offsetTop).map(node => {
    const rect = node.getBoundingClientRect();
    return (rect.left + rect.width / 2 - bounds.left) / bounds.width;
  });
}

function network(width: number, height: number, input: number[], output: number[]) {
  const count = Math.min(7, Math.max(4, Math.round(width / 140)));
  const spread = (n: number) => Array.from({ length: n }, (_, i) => (i + 0.5) / n);
  const rows = [input, spread(count), spread(count - 1), output];
  const neurons = rows.map((row, layer) => row.map((fraction, i) => ({
    x: width * fraction,
    y: height * layer / 3,
    time: travel * layer / 3 + (layer === 1 || layer === 2 ? 105 * Math.sin(i * 4 + layer) : 0),
    color: colors[layer],
  })));
  const links: Link[] = [];
  neurons.slice(1).forEach((row, layer) => {
    neurons[layer].forEach((from, i) => row.forEach((to, j) => {
      if (row.length > 1 && neurons[layer].length > 1 && Math.abs(to.x - from.x) > width * .49) return;
      links.push({ from, to, weight: .36 + .64 * Math.abs(Math.sin(i * 7 + j * 13 + layer + 1)) });
    }));
  });
  return { neurons: neurons.flat(), links };
}

function dot(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

// The same cubic curve drives the wire, the packet head and its fading tail.
function trace(ctx: CanvasRenderingContext2D, { from, to }: Link, start: number, end: number) {
  ctx.beginPath();
  for (let i = 0; i <= 16; i++) {
    const t = start + (end - start) * i / 16;
    const x = from.x + (to.x - from.x) * t * t * (3 - 2 * t);
    const y = from.y + (to.y - from.y) * (t + .56 * t * (1 - t) * (1 - 2 * t));
    ctx.lineTo(x, y);
  }
}

function prepare(canvas: HTMLCanvasElement, source: HTMLElement, target: HTMLElement) {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const ratio = Math.min(window.devicePixelRatio, 2);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  const ctx = canvas.getContext("2d")!;
  ctx.scale(ratio, ratio);
  ctx.lineCap = "round";
  const { links, neurons } = network(width, height, ports(source, true), ports(target, false));
  const spectrum = ctx.createLinearGradient(0, 0, 0, height);
  colors.forEach((color, i) => spectrum.addColorStop(i / 3, color));
  const backdrop = document.createElement("canvas");
  backdrop.width = canvas.width;
  backdrop.height = canvas.height;
  const base = backdrop.getContext("2d")!;
  base.scale(ratio, ratio);
  base.strokeStyle = spectrum;
  for (const link of links) {
    base.globalAlpha = .12 + .23 * link.weight;
    base.lineWidth = .6 + link.weight * .65;
    trace(base, link, 0, 1);
    base.stroke();
  }
  base.globalAlpha = 1;
  for (const { x, y, color } of neurons) {
    dot(base, x, y, 7, color + "28");
    dot(base, x, y, 4.8, color);
    dot(base, x, y, 4, "#071228");
    dot(base, x, y, 2.35, color);
  }

  return (time: number | null) => {
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(backdrop, 0, 0, width, height);
    if (time === null) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const link of links) {
      const { from, to, weight } = link;
      const progress = (time - from.time) / (to.time - from.time);
      if (progress < 0 || progress > 1.32) continue;
      ctx.strokeStyle = spectrum;
      // Shorter, brighter strokes toward the leading edge give the signal depth.
      for (const [length, thickness, brightness] of trails) {
        const tail = Math.max(0, progress - length);
        if (tail >= 1) continue;
        trace(ctx, link, tail, Math.min(1, progress));
        ctx.globalAlpha = weight * brightness;
        ctx.lineWidth = thickness;
        ctx.stroke();
      }
    }
    for (const node of neurons) {
      const age = (time - node.time + period) % period;
      if (age > 560) continue;
      const power = (1 - age / 560) ** 2;
      ctx.globalAlpha = power;
      const glow = ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, 29);
      glow.addColorStop(0, node.color);
      glow.addColorStop(1, node.color + "00");
      ctx.fillStyle = glow;
      ctx.fillRect(node.x - 29, node.y - 29, 58, 58);
      dot(ctx, node.x, node.y, 4 + 2 * power, "#fff");
      ctx.strokeStyle = node.color;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(node.x, node.y, 7 + age / 25, 0, 2 * Math.PI);
      ctx.stroke();
    }
    ctx.restore();
  };
}

const trails = [[.32, 5, .09], [.23, 2, .32], [.12, 1.6, .65], [.035, 3, 1]];

export function useNeuralFlow(stackRef: RefObject<HTMLDivElement | null>, selection: string) {
  useEffect(() => {
    const stack = stackRef.current;
    if (!stack) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const layers = stack.querySelectorAll<HTMLElement>(".nn-layer, .nn-output-node");
    const bridges = Array.from(stack.querySelectorAll("canvas"), (canvas, i) => ({
      canvas, source: layers[i], target: layers[i + 1], visible: false,
      draw: prepare(canvas, layers[i], layers[i + 1]),
    }));
    let frame = 0;
    const epoch = performance.now();
    function tick(now: number) {
      bridges.forEach(({ draw, visible, source, target }, i) => {
        if (!visible) return;
        // A receiver integrates the incoming wave before forwarding it.
        const phase = (now - epoch + i * (period - travel - dwell)) % period;
        draw(phase);
        if (i === 0) source.classList.toggle("nn-firing", phase < 350 || phase > period - dwell);
        target.classList.toggle("nn-firing", phase >= travel && phase < travel + dwell + 300);
      });
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(frame);
      layers.forEach(layer => layer.classList.remove("nn-firing"));
      if (motion.matches) bridges.forEach(bridge => bridge.draw(null));
      else if (bridges.some(bridge => bridge.visible)) frame = requestAnimationFrame(tick);
    }
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        const bridge = bridges.find(item => item.canvas === entry.target);
        if (bridge) bridge.visible = entry.isIntersecting;
      });
      sync();
    }, { rootMargin: "100px" });
    const resize = new ResizeObserver(() => {
      for (const bridge of bridges) {
        bridge.draw = prepare(bridge.canvas, bridge.source, bridge.target);
        bridge.draw(null);
      }
    });
    bridges.forEach(({ canvas }) => {
      observer.observe(canvas);
      resize.observe(canvas);
    });
    motion.addEventListener("change", sync);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resize.disconnect();
      motion.removeEventListener("change", sync);
    };
  }, [stackRef, selection]);
}
