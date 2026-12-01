/* Fixed, hand-drawn chibi poses for the left scene pane. */
(function (global) {
  'use strict';
  const actions = ['writing', 'reading', 'typing', 'idle-a', 'idle-b', 'angry', 'happy', 'neutral'];

  // Per-cell source rectangle and registration: x, y, width, height,
  // horizontal head center and bottom of the visible main figure.
  const sheets = {
  "jennifer": {
    "src": "assets/static-companions/jennifer-poses-v3.png",
    "designHeight": [270, 256],
    "poses": [
      [60, 36, 238, 281, 119, 277],
      [358, 36, 239, 280, 119, 276],
      [655, 36, 237, 280, 118, 276],
      [948, 36, 252, 280, 121, 276],
      [60, 343, 239, 273, 119, 269],
      [358, 343, 239, 274, 119, 270],
      [649, 343, 243, 273, 124, 269],
      [946, 343, 246, 280, 123, 276],
      [67, 649, 225, 258, 111, 254],
      [367, 648, 221, 261, 110, 257],
      [664, 649, 221, 261, 111, 257],
      [928, 650, 257, 259, 144, 255],
      [64, 949, 228, 262, 114, 258],
      [358, 949, 232, 269, 119, 265],
      [656, 949, 232, 265, 119, 261],
      [956, 950, 233, 266, 116, 262]
    ]
  },
  "minato": {
    "src": "assets/static-companions/minato-poses-v3.png",
    "designHeight": [282, 269],
    "poses": [
      [62, 15, 227, 295, 113, 291],
      [365, 18, 229, 293, 115, 289],
      [667, 17, 229, 290, 117, 286],
      [980, 18, 236, 282, 110, 278],
      [62, 330, 228, 285, 113, 281],
      [364, 332, 233, 283, 116, 279],
      [668, 330, 234, 284, 116, 280],
      [973, 330, 233, 295, 117, 291],
      [64, 644, 219, 277, 108, 273],
      [365, 646, 222, 276, 111, 272],
      [674, 646, 219, 275, 108, 271],
      [974, 651, 227, 270, 114, 266],
      [62, 954, 223, 278, 110, 274],
      [365, 958, 225, 274, 111, 270],
      [668, 956, 223, 276, 114, 272],
      [974, 955, 226, 276, 114, 272]
    ]
  },
  "qing": {
    "src": "assets/static-companions/qing-poses-v3.png",
    "designHeight": [270, 268],
    "poses": [
      [98, 37, 238, 280, 118, 276],
      [385, 36, 236, 280, 117, 276],
      [651, 36, 238, 281, 117, 277],
      [928, 36, 244, 276, 117, 272],
      [98, 343, 245, 272, 118, 268],
      [383, 343, 239, 271, 119, 267],
      [647, 343, 239, 270, 121, 266],
      [927, 343, 239, 280, 118, 276],
      [85, 642, 235, 271, 111, 267],
      [374, 642, 232, 271, 112, 267],
      [645, 642, 232, 271, 115, 267],
      [926, 642, 252, 271, 117, 267],
      [85, 943, 225, 277, 111, 273],
      [367, 943, 233, 277, 119, 273],
      [644, 943, 233, 277, 116, 273],
      [927, 943, 234, 288, 116, 284]
    ]
  }
};

  function loadImage(url) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Missing static companion pose sheet: ' + url));
      image.src = url;
    });
  }

  function preparePose(image, [x, y, width, height, center, bottom]) {
    const crop = document.createElement('canvas');
    crop.width = width;
    crop.height = height;
    const ctx = crop.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(image, x, y, width, height, 0, 0, width, height);
    const canvas = global.cleanAnimationFrame?.(crop, 0, 0, 1, 1)?.canvas || crop;
    return {canvas, width, height, center, bottom};
  }

  class StaticCompanions {
    constructor() {
      this.poses = {};
      this.ready = false;
    }

    async load(resolve = path => global.STUDY_ASSETS?.[path] || path) {
      const loaded = await Promise.all(Object.entries(sheets).map(async ([id, sheet]) => {
        const url = typeof resolve === 'function' ? await resolve(sheet.src) : resolve[sheet.src] || sheet.src;
        const image = await loadImage(url);
        return [id, sheet.poses.map(rect => preparePose(image, rect))];
      }));
      this.poses = Object.fromEntries(loaded);
      this.ready = true;
      return {loaded: loaded.map(([id]) => id), poseCount: loaded.length * 16};
    }

    draw(ctx, id, action, box, view = 'front') {
      const group = this.poses[id];
      if (!group || !Number.isFinite(box?.height) || box.height <= 0) return null;
      const actionIndex = actions.includes(action) ? actions.indexOf(action) : actions.indexOf('neutral');
      const viewIndex = view === 'back' ? 1 : 0;
      const poseIndex = viewIndex * actions.length + actionIndex;
      const pose = group[poseIndex];
      const scale = box.height / sheets[id].designHeight[viewIndex];
      const x = box.centerX - pose.center * scale;
      const y = box.bottomY - pose.bottom * scale;
      const width = pose.width * scale;
      const height = pose.height * scale;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(pose.canvas, x, y, width, height);
      return {x, y, width, height, poseIndex, frameIndex: 0, static: true, scene: id, action: actions[actionIndex], view: viewIndex === 1 ? 'back' : 'front'};
    }
  }

  StaticCompanions.ASSETS = Object.values(sheets).map(sheet => sheet.src);
  StaticCompanions.ACTIONS = actions;
  global.StaticCompanions = StaticCompanions;

  if (typeof module !== 'undefined') module.exports = {StaticCompanions};
})(typeof window !== 'undefined' ? window : globalThis);
