// Every visible planet paints on the same frame. Sleep between the chosen
// cadence's deadlines and cancel the wake-up when the last portrait leaves.
const painters = new Set();
let frame = 0;
let timer = 0;

function draw(now) {
  frame = 0;
  let next = Infinity;
  for (const item of painters) {
    if (now >= item.due - 1) {
      const delta = Math.min(160, Math.max(0, now - item.previous));
      item.previous = now;
      item.paint(delta);
      item.due = now + item.interval;
    }
    next = Math.min(next, item.due);
  }
  if (painters.size) {
    timer = setTimeout(() => {
      timer = 0;
      frame = requestAnimationFrame(draw);
    }, Math.max(0, next - performance.now() - 6));
  }
}

export function animatePortrait(fps, paint) {
  const now = performance.now();
  const item = { interval: 1000 / fps, due: now, previous: now, paint };
  painters.add(item);
  if (!frame && !timer) frame = requestAnimationFrame(draw);
  return () => {
    painters.delete(item);
    if (painters.size) return;
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    frame = timer = 0;
  };
}

