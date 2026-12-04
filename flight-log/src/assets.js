export const shipArt = './art/universe/model-ship.webp';

const decoded = new Map();
function prepareImage(url) {
  if (!decoded.has(url)) {
    const image = new Image();
    image.decoding = 'async';
    image.src = url;
    decoded.set(url, image.decode().catch(() => { decoded.delete(url); }));
  }
  return decoded.get(url);
}

export function prepareScene(target) {
  const names = target === 'terralis' ? ['terralis-sky', 'terralis-ground', 'model-pilot'] : [target];
  return Promise.all(names.map(name => prepareImage('./art/universe/' + name + '.webp')));
}
