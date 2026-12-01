(function (global) {
  'use strict';

  const SCENES = ['qing', 'jennifer'];
  const ACTIONS = ['writing', 'reading', 'typing', 'idle-a', 'idle-b', 'angry', 'happy', 'neutral'];
  const FILES = Object.fromEntries(SCENES.map(scene => [
    scene, Object.fromEntries(ACTIONS.map(action => [action, `assets/solo-near-v5/${scene}/${action}.png`])),
  ]));

  // Pixel coordinates in a native 627 × 627 cell, inset from the actual
  // bars, window dressing and lamp. The open Qing sash has its own mask.
  const CELL_SIZE = 627;
  const QING_GLASS = [
    [[98, 20], [129, 43], [129, 64], [98, 48]],
    [[98, 70], [130, 94], [130, 149], [98, 135]],
    [[149, 58], [157, 66], [158, 88], [149, 82]],
    [[149, 107], [159, 113], [159, 157], [149, 154]],
    [[76, 67], [79, 68], [79, 126], [65, 123]],
    [[62, 150], [79, 155], [79, 214], [46, 213], [51, 182]],
    [[98, 161], [130, 169], [130, 216], [98, 216]],
    [[149, 175], [159, 181], [159, 216], [149, 216]],
    [[51, 242], [68, 242], [67, 259], [52, 277]],
    [[153, 240], [159, 240], [159, 279], [155, 279]],
  ];
  const QING_HAPPY_GLASS = [
    [[103, 23], [138, 46], [138, 74], [103, 52]],
    [[103, 77], [139, 100], [139, 155], [103, 140]],
    [[157, 62], [168, 73], [169, 96], [157, 90]],
    [[157, 111], [169, 118], [169, 162], [157, 159]],
    [[80, 70], [85, 72], [85, 133], [69, 128]],
    [[63, 155], [84, 159], [84, 222], [45, 222], [51, 187]],
    [[105, 167], [139, 176], [139, 228], [105, 228]],
    [[158, 183], [169, 189], [169, 228], [158, 228]],
    [[51, 254], [70, 254], [69, 270], [52, 290]],
    [[163, 254], [169, 254], [169, 293], [164, 293]],
  ];
  const QING_OPEN_GLASS = [
    [[100, 14], [123, 34], [123, 62], [100, 51]],
    [[100, 69], [126, 84], [126, 127], [138, 124], [138, 149], [100, 139]],
    [[75, 70], [85, 76], [85, 141], [59, 135]],
    [[57, 151], [85, 160], [85, 226], [43, 227], [44, 189]],
    [[101, 164], [141, 176], [141, 229], [101, 229]],
    [[156, 180], [169, 185], [169, 230], [156, 230]],
    [[48, 244], [75, 244], [75, 267], [50, 295]],
    [[153, 242], [169, 242], [169, 299], [157, 302]],
  ];
  const JENNIFER_GLASS = [
    [[569, 48], [617, 20], [617, 101], [568, 116]],
    [[569, 137], [616, 120], [616, 223], [578, 211], [568, 203]],
  ];
  const GLASS = Object.fromEntries(Object.entries({
    qing: QING_GLASS, qingOpen: QING_OPEN_GLASS, qingHappy: QING_HAPPY_GLASS,
    jennifer: JENNIFER_GLASS,
  }).map(([key, cells]) => [
    key, cells.map(cell => cell.map(([x, y]) => [x / CELL_SIZE, y / CELL_SIZE])),
  ]));
  const HIT = {
    qing: [.46, .22, .45, .77],
    jennifer: [.37, .17, .49, .82],
  };

  const defaultResolve = path => (global.STUDY_ASSETS || {})[path] || path;
  const loadImage = src => new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Unable to load seated animation: ${src}`));
    image.src = src;
  });

  function clipBounds(rect) {
    const size = Math.max(rect.width, rect.height);
    return {x: rect.x + (rect.width - size) / 2, y: rect.y + (rect.height - size) / 2, size};
  }

  class SoloNearV5 {
    constructor() {
      this.images = {};
      this.loads = {};
      this.lastFrame = null;
    }

    async load(resolve = defaultResolve, scene) {
      const scenes = scene ? SCENES.filter(id => id === scene) : SCENES;
      if (!scenes.length) return {ready: false, scenes};
      await Promise.all(scenes.map(id => {
        this.loads[id] ??= Promise.all(ACTIONS.map(async action => {
          const image = await loadImage(await resolve(FILES[id][action]));
          if (image.width !== CELL_SIZE * 2 || image.height !== CELL_SIZE * 2) {
            throw new Error(`Unexpected seated animation dimensions: ${FILES[id][action]}`);
          }
          return [action, image];
        })).then(entries => {
          this.images[id] = Object.fromEntries(entries);
        }).catch(error => {
          delete this.loads[id];
          throw error;
        });
        return this.loads[id];
      }));
      return {ready: true, scenes};
    }

    glassCells(state) {
      if (state.scene === 'qing') {
        if (state.action === 'idle-a') return GLASS.qingOpen;
        if (state.action === 'happy') return GLASS.qingHappy;
      }
      return GLASS[state.scene] || [];
    }

    glassPolygons(state, rect) {
      const cells = this.glassCells(state);
      if (!rect) return cells;
      const {x, y, size} = clipBounds(rect);
      const inset = 1 / CELL_SIZE;
      const croppedSpan = 1 - 2 * inset;
      return cells.map(cell => cell.map(([u, v]) => [
        x + (u - inset) / croppedSpan * size, y + (v - inset) / croppedSpan * size,
      ]));
    }

    draw(ctx, state, rect) {
      const {scene} = state;
      const images = this.images[scene];
      if (!images || rect.width <= 0 || rect.height <= 0) return null;
      const action = ACTIONS.includes(state.action) ? state.action : 'neutral';
      const progress = Number.isFinite(state.progress) ? state.progress : 0;
      const frameIndex = Math.floor(((progress % 1 + 1) % 1) * 4);
      const {x, y, size} = clipBounds(rect);
      const inset = 1;
      const sourceSize = CELL_SIZE - 2 * inset;

      ctx.save();
      ctx.beginPath();
      ctx.rect(rect.x, rect.y, rect.width, rect.height);
      ctx.clip();
      ctx.imageSmoothingEnabled = false;
      ctx.filter = state.period === 'night' ? 'brightness(.85) saturate(.92)' :
        state.period === 'dusk' ? 'sepia(.07) saturate(.96)' : 'none';
      ctx.drawImage(images[action], (frameIndex % 2) * CELL_SIZE + inset,
        Math.floor(frameIndex / 2) * CELL_SIZE + inset, sourceSize, sourceSize, x, y, size, size);
      ctx.restore();

      const [left, top, width, height] = HIT[scene];
      const actorX = Math.max(rect.x, x + left * size);
      const actorY = Math.max(rect.y, y + top * size);
      this.lastFrame = {
        scene, action, frameIndex, frameCount: 4, integratedFurniture: true,
        openWindowBaked: scene === 'qing' && action === 'idle-a',
        x: actorX, y: actorY,
        width: Math.min(rect.x + rect.width, x + (left + width) * size) - actorX,
        height: Math.min(rect.y + rect.height, y + (top + height) * size) - actorY,
      };
      return this.lastFrame;
    }
  }

  SoloNearV5.ASSETS = Object.values(FILES).flatMap(Object.values);
  global.SoloNearV5 = SoloNearV5;
})(typeof window === 'undefined' ? globalThis : window);
