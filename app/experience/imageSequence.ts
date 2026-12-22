// Each clip spans one scene, with one WebP per source sample.
export const roomMobileQuery = '(max-width: 800px)';
export const portraitQuery = '(max-width: 720px) and (max-aspect-ratio: 3/4)';

export function createImageSequence(canvas: HTMLCanvasElement, name: 'water' | 'train' | 'celine-v2') {
  const context = canvas.getContext('2d');
  const room = name === 'celine-v2';
  const count = (room ? 10 : 5) * 12;
  const mobile = matchMedia(room ? roomMobileQuery : portraitQuery).matches;
  const folder = mobile ? 'mobile' : 'desktop';
  canvas.width = room ? (mobile ? 576 : 896) : (mobile ? 540 : 1280);
  canvas.height = room ? (mobile ? 324 : 504) : 720;
  const controller = new AbortController();
  // Keep small compressed files for reverse scroll, but only decode a rolling window.
  const files = new Map<number, Blob>();
  const decoded = new Map<number, ImageBitmap>();
  const pending = new Set<number>();
  const failed = new Set<number>();
  let wanted: number[] = [];
  let target = -1;
  let shown = -1;
  let direction = 1;

  function draw() {
    const index = wanted.find(i => decoded.has(i));
    if (index === undefined || index === shown) return;
    if (shown >= 0 && Math.abs(index - target) >= Math.abs(shown - target)) return;
    context?.drawImage(decoded.get(index)!, 0, 0);
    shown = index;
    canvas.dataset.frame = String(index);
  }

  async function load(index: number) {
    pending.add(index);
    try {
      let file = files.get(index);
      if (!file) {
        const path = `/experience/${name}/${folder}/${String(index).padStart(room ? 3 : 2, '0')}.webp`;
        const response = await fetch(path, { signal: controller.signal });
        if (!response.ok) throw new Error(String(response.status));
        file = await response.blob();
        files.set(index, file);
      }
      if (!wanted.includes(index)) return;
      const bitmap = await createImageBitmap(file);
      if (!wanted.includes(index)) return bitmap.close();
      decoded.set(index, bitmap);
      draw();
    } catch {
      // A missing frame should not hide the last successfully painted frame.
      failed.add(index);
    } finally {
      pending.delete(index);
      pump();
    }
  }

  function pump() {
    for (const i of wanted) {
      if (pending.size >= 4) break;
      if (!decoded.has(i) && !pending.has(i) && !failed.has(i)) void load(i);
    }
  }

  function release() {
    if (target < 0) return;
    wanted = [];
    target = -1;
    for (const bitmap of decoded.values()) bitmap.close();
    decoded.clear();
  }

  return {
    update(progress: number) {
      const next = Math.round(Math.max(0, Math.min(1, progress)) * (count - 1));
      if (next === target) return;
      direction = target < 0 ? (next > count / 2 ? -1 : 1) : next > target ? 1 : -1;
      target = next;
      wanted = [target];
      // At rest the opening frame is sufficient. Resume the full window on movement.
      const single = (name === 'water' && next === 0) ||
        (room && matchMedia('(prefers-reduced-motion: reduce)').matches);
      const ahead = single ? 0 : room ? 6 : 9;
      for (let step = 1; step <= ahead; step++) {
        wanted.push(target + step * direction);
        if (step <= 3) wanted.push(target - step * direction);
      }
      wanted = wanted.filter(i => i >= 0 && i < count);
      for (const [i, bitmap] of decoded) {
        if (!wanted.includes(i) && !(room && i === 0)) {
          bitmap.close();
          decoded.delete(i);
        }
      }
      draw();
      pump();
    },
    release,
    destroy() {
      controller.abort();
      release();
      files.clear();
      delete canvas.dataset.frame;
    },
  };
}
