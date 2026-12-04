/* The left interior uses native room art and redraws measured furniture in front of each static companion. */
(function (global) {
  'use strict';

  const geometry = {
    qing: {
      daySource: [0, 0, 706, 941], pairSize: [1536, 1024],
      day: {
        seat: [199, 516, 101],
        chair: [
          [[209, 476], [251, 457], [256, 456], [260, 460], [259, 470], [255, 481], [254, 506], [250, 521], [220, 537], [202, 544], [197, 540], [198, 522], [203, 498]],
          [[165, 505], [171, 504], [200, 514], [206, 520], [204, 536], [200, 542], [183, 542], [169, 533], [163, 522]]
        ],
        desk: [[[100, 508], [168, 485], [172, 492], [117, 523], [101, 523]]],
        windows: [
          [[68, 337], [109, 310], [127, 353], [139, 395], [122, 412], [68, 446]],
          [[251, 232], [328, 211], [342, 263], [355, 301], [355, 336], [231, 365], [231, 322], [242, 274]]
        ]
      },
      evening: {
        seat: [215, 579, 110],
        chair: [
          [[220, 543], [225, 535], [273, 511], [279, 511], [282, 517], [278, 537], [274, 567], [272, 583], [268, 590], [222, 609], [217, 604], [217, 585]],
          [[176, 562], [183, 562], [215, 576], [222, 582], [220, 604], [214, 611], [195, 609], [181, 601], [176, 593]]
        ],
        desk: [[[104, 562], [179, 538], [183, 547], [123, 584], [104, 583]]],
        windows: [
          [[72, 367], [117, 334], [132, 371], [146, 424], [125, 449], [73, 489]],
          [[272, 259], [358, 235], [374, 296], [387, 335], [386, 376], [250, 409], [251, 365], [263, 312]]
        ]
      }
    },
    jennifer: {
      daySource: [0, 0, 694, 941], pairSize: [1537, 1023],
      day: {
        seat: [499, 495, 100],
        chair: [
          [[458, 461], [464, 458], [481, 460], [495, 465], [505, 470], [510, 479], [514, 495], [513, 511], [506, 517], [477, 510], [464, 504], [458, 495]],
          [[470, 514], [495, 520], [522, 518], [539, 509], [542, 513], [540, 520], [519, 530], [506, 533], [482, 527], [471, 521]]
        ],
        desk: [[[531, 474], [568, 482], [602, 491], [602, 501], [565, 491], [532, 486]]],
        windows: [[[524, 233], [618, 261], [618, 391], [525, 369]]]
      },
      evening: {
        seat: [549, 537, 109],
        chair: [
          [[505, 504], [513, 501], [531, 503], [550, 509], [559, 517], [563, 532], [563, 551], [557, 562], [545, 564], [522, 558], [512, 553], [507, 547]],
          [[516, 560], [541, 568], [566, 566], [587, 555], [599, 561], [595, 566], [568, 580], [551, 582], [527, 575], [517, 569]]
        ],
        desk: [[[570, 522], [615, 535], [649, 544], [648, 552], [607, 542], [571, 532]]],
        windows: [[[568, 249], [673, 283], [673, 421], [568, 392]]]
      }
    },
    minato: {
      daySource: [0, 0, 707, 941], pairSize: [1536, 1024],
      day: {
        seat: [101, 651, 102],
        sitterSpace: [[[43, 489], [168, 489], [165, 598], [111, 621], [107, 653], [49, 668]]],
        chair: [
          [[56, 607], [60, 604], [70, 612], [86, 617], [100, 623], [106, 628], [106, 639], [102, 646], [91, 645], [76, 640], [61, 633], [56, 628]],
          [[59, 632], [65, 633], [64, 675], [59, 677]],
          [[100, 643], [107, 644], [105, 669], [99, 669]]
        ],
        desk: [[[105, 597], [124, 608], [158, 612], [181, 609], [196, 604], [196, 611], [183, 620], [159, 625], [125, 619], [106, 609]]],
        windows: [
          [[48, 321], [411, 107], [412, 354], [332, 396], [47, 601]],
          [[427, 144], [540, 202], [539, 394], [428, 348]]
        ]
      },
      evening: {
        seat: [111, 713, 111],
        sitterSpace: [[[48, 544], [174, 544], [170, 654], [120, 680], [116, 714], [52, 732]]],
        chair: [
          [[61, 664], [66, 661], [76, 670], [94, 677], [109, 682], [115, 688], [115, 701], [112, 709], [104, 709], [83, 703], [68, 695], [63, 689]],
          [[65, 692], [73, 695], [71, 731], [65, 734]],
          [[109, 701], [116, 703], [114, 731], [107, 732]]
        ],
        desk: [[[112, 656], [132, 666], [168, 669], [188, 665], [210, 658], [209, 668], [195, 677], [169, 681], [132, 678], [113, 669]]],
        windows: [
          [[49, 351], [448, 116], [448, 398], [343, 460], [49, 649]],
          [[460, 157], [589, 222], [589, 434], [461, 396]]
        ]
      }
    }
  };

  // Source-pixel glass cells stop before the frame, curtain and windowsill.
  // A row is specified by its clear horizontal spans and two perspective edges.
  function panes(spans, [top, topSlope], [bottom, bottomSlope]) {
    return spans.map(([l, r]) => [[l, top + l * topSlope], [r, top + r * topSlope],
      [r, bottom + r * bottomSlope], [l, bottom + l * bottomSlope]])
      .filter(points => points[0][1] + 3 < points[3][1] && points[1][1] + 3 < points[2][1]);
  }

  const glassGeometry = {
    qing: {
      day: [
        [
          ...panes([[71, 78], [83, 104], [112, 118]], [381, -.635], [415, -.625]),
          ...panes([[70, 78], [83, 104], [112, 126]], [422, -.625], [467, -.625]),
          ...panes([[68, 78], [83, 103], [112, 122]], [473, -.625], [490, -.625])
        ],
        [
          ...panes([[248, 259], [267, 319], [329, 338]], [298, -.25], [326, -.25]),
          ...panes([[233, 259], [267, 318], [329, 350]], [332, -.25], [391, -.25]),
          ...panes([[232, 259], [268, 318], [329, 352]], [399, -.25], [419, -.25])
        ]
      ],
      evening: [
        [
          ...panes([[78, 84], [89, 111], [118, 123]], [418, -.67], [443, -.64]),
          ...panes([[74, 84], [89, 111], [119, 134]], [450, -.64], [496, -.64]),
          ...panes([[74, 84], [89, 111], [119, 128]], [501, -.64], [533, -.64])
        ],
        [
          ...panes([[262, 279], [288, 345], [355, 368]], [328, -.25], [365, -.25]),
          ...panes([[251, 279], [288, 345], [355, 382]], [372, -.25], [438, -.25]),
          ...panes([[253, 279], [289, 346], [356, 383]], [446, -.25], [472, -.25])
        ]
      ]
    },
    jennifer: {
      day: [[
        [[523, 229], [570, 244], [570, 294], [523, 277]],
        [[581, 250], [616, 261], [616, 308], [581, 296]],
        [[523, 287], [570, 304], [570, 383], [523, 367]],
        [[581, 308], [616, 320], [616, 373], [601, 391], [581, 387]]
      ]],
      evening: [[
        [[567, 249], [620, 265], [620, 320], [568, 301]],
        [[631, 271], [670, 285], [670, 337], [631, 322]],
        [[568, 311], [620, 332], [620, 415], [568, 401]],
        [[631, 337], [670, 351], [670, 408], [651, 424], [631, 417]]
      ]]
    },
    minato: {
      day: [
        [
          ...panes([[49, 111], [121, 178], [190, 238], [247, 294], [304, 350], [360, 411]], [355, -.59], [407, -.59]),
          ...panes([[49, 110], [121, 178], [190, 237], [247, 293], [304, 350], [360, 411]], [416, -.59], [600, -.64])
        ],
        [[[429, 145], [536, 204], [536, 321], [429, 306]]]
      ],
      evening: [
        [
          ...panes([[51, 117], [127, 196], [207, 267], [277, 328], [339, 390], [401, 446]], [385, -.59], [441, -.59]),
          ...panes([[51, 116], [127, 195], [207, 267], [277, 328], [339, 390], [401, 445]], [450, -.59], [640, -.62])
        ],
        [[[461, 160], [586, 224], [586, 353], [462, 330]]]
      ]
    }
  };

  const plates = Object.fromEntries(Object.keys(geometry).map(id => [id, {
    day: 'assets/art/' + id + '-plate.png',
    overcast: 'assets/solo-rooms-v4/' + id + '-indoor-overcast-v4.png',
    evening: 'assets/solo-rooms-v4/' + id + '-indoor-dusk-night-v4.png'
  }]));

  function loadImage(url) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Missing full resolution room: ' + url.slice(0, 200)));
      image.src = url;
    });
  }

  function toPath(ctx, polygons, width, height) {
    ctx.beginPath();
    for (const polygon of polygons) {
      polygon.forEach(([x, y], i) => i ? ctx.lineTo(x * width, y * height) : ctx.moveTo(x * width, y * height));
      ctx.closePath();
    }
  }

  class SoloRoomV4 {
    constructor() {
      this.images = {};
      this.ready = false;
    }

    async load(resolver = key => global.STUDY_ASSETS?.[key] || key, scene) {
      const resolve = typeof resolver === 'function' ? resolver : key => resolver[key] || key;
      const files = scene ? Object.values(plates[scene] || {}) : SoloRoomV4.ASSETS;
      const assets = await Promise.all(files.map(async key => [key, this.images[key] || await loadImage(await resolve(key))]));
      Object.assign(this.images, Object.fromEntries(assets));
      this.ready = true;
      return {rooms: Object.keys(plates).length, nativePeriodPlates: 9};
    }

    getGeometry(state, split = .425) {
      const source = geometry[state.scene];
      if (!source) return null;
      const day = state.period !== 'dusk' && state.period !== 'night';
      const phase = day ? 'day' : state.period;
      const [fullWidth, fullHeight] = source.pairSize;
      const halfWidth = Math.floor(fullWidth / 2);
      const crop = day
        ? source.daySource
        : phase === 'night'
          ? [halfWidth, 0, fullWidth - halfWidth, fullHeight]
          : [0, 0, halfWidth, fullHeight];
      const [, , sourceWidth, sourceHeight] = crop;
      const {seat, chair, desk, windows, sitterSpace = []} = day ? source.day : source.evening;
      const norm = polygons => polygons.map(points => points.map(([x, y]) => [x / sourceWidth * split, y / sourceHeight]));
      const glassGroups = glassGeometry[state.scene][day ? 'day' : 'evening'].map(norm);
      return {
        crop,
        phase,
        asset: plates[state.scene][day ? (state.weather && state.weather !== 'sunny' ? 'overcast' : 'day') : 'evening'],
        seat: {x: seat[0] / sourceWidth * split, y: seat[1] / sourceHeight, height: seat[2] / sourceHeight},
        chair: norm(chair),
        sitterSpace: norm(sitterSpace),
        desk: norm(desk),
        windows: norm(windows),
        glassGroups,
        glassCells: glassGroups.flat()
      };
    }

    drawRoom(ctx, state, width, height, split = .425) {
      const cell = this.getGeometry(state, split);
      const source = cell && this.images[cell.asset];
      if (!source) return false;
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      if(state.scene==='minato'&&global.WindowWeatherV8.diffuse(state))ctx.filter=global.WindowWeatherV8.diffuse(state);ctx.drawImage(source, ...cell.crop, 0, 0, width * split, height);
      ctx.restore();
      return true;
    }

    drawFigure(ctx, state, figures, width, height, split = .425) {
      const cell = this.getGeometry(state, split);
      if (!cell) return null;
      const {seat} = cell;
      ctx.save();
      if (cell.sitterSpace.length) {
        toPath(ctx, cell.sitterSpace, width, height);
        ctx.clip();
      }
      const centerX = seat.x * width;
      if (state.scene === 'qing') {
        ctx.translate(centerX, 0);
        ctx.scale(-1, 1);
        ctx.translate(-centerX, 0);
      }
      ctx.filter = cell.phase === 'night' ? 'brightness(.82) saturate(.88)' : cell.phase === 'dusk' ? 'brightness(.93)' : 'none';
      const pose = figures.draw(ctx, state.scene, state.action, {
        centerX,
        bottomY: seat.y * height,
        height: seat.height * height
      }, 'back');
      ctx.restore();
      if (!pose) return null;
      if (state.scene === 'qing') pose.x = centerX * 2 - pose.x - pose.width;
      ctx.save();
      toPath(ctx, [...cell.desk, ...cell.chair], width, height);
      ctx.clip();
      this.drawRoom(ctx, state, width, height, split);
      ctx.restore();
      if (state.scene === 'minato') this.drawTabletopProps(ctx, state, cell, width, height, split);
      return pose;
    }

    drawTabletopProps(ctx, state, cell, width, height, split) {
      if (!['writing','reading','typing'].includes(state.action)) return;
      // Small game-native props use the measured tabletop plane, rather than
      // the low, straight-on prop baseline in the original rear sprite.
      const [, , sw, sh] = cell.crop;
      ctx.save(); ctx.imageSmoothingEnabled = false;
      ctx.scale(width * split / sw, height / sh);
      if (cell.phase !== 'day') ctx.scale(sw / 707, sh / 941);
      ctx.filter = cell.phase === 'night' ? 'brightness(.82) saturate(.88)' : cell.phase === 'dusk' ? 'brightness(.93)' : 'none';
      const poly = (points, color) => {ctx.fillStyle=color; ctx.beginPath(); points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y)); ctx.closePath();ctx.fill();};
      if (state.action === 'typing') {
        poly([[142,573],[176,582],[173,600],[139,591]], '#505961');
        poly([[145,577],[173,584],[170,596],[142,589]], '#a9bec2');
        poly([[139,591],[173,600],[159,608],[126,600]], '#bac1bd');
        poly([[139,594],[167,601],[158,605],[132,599]], '#7a8384');
        poly([[142,597],[161,602],[157,604],[139,600]], '#b4c0bf');
      } else {
        const lift=state.action==='reading'?15:0;
        poly([[127,592-lift],[143,586-lift],[161,594-lift],[164,601-lift],[145,607-lift],[127,600-lift]], '#716151');
        poly([[129,591-lift],[143,587-lift],[145,603-lift],[129,598-lift]], '#e9dfc8');
        poly([[144,587-lift],[160,594-lift],[162,599-lift],[146,603-lift]], '#f4ead4');
        ctx.strokeStyle='#b1a790';ctx.lineWidth=.75;
        for(let n=0;n<3;n++){ctx.beginPath();ctx.moveTo(132,592+n*2-lift);ctx.lineTo(140,590+n*2-lift);ctx.moveTo(149,592+n*2-lift);ctx.lineTo(158,595+n*2-lift);ctx.stroke();}
      }
      const handY=state.action==='reading'?582:598;
      poly([[112,608],[119,603],[133,handY-2],[139,handY+2],[123,613],[115,613]], '#d9ccb0');
      poly([[130,handY-1],[133,handY-3],[138,handY],[136,handY+4],[132,handY+3]], '#52614e');
      poly([[135,handY],[139,handY-1],[144,handY+1],[143,handY+4],[138,handY+4]], '#e3b08b');
      if(state.action==='writing'){ctx.strokeStyle='#474846';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(140,594);ctx.lineTo(147,585);ctx.stroke();ctx.fillStyle='#b19a5e';ctx.fillRect(146,585,1,2);}
      ctx.restore();
    }

    windowPolygons(state, split = .425) {
      return this.getGeometry(state, split)?.windows || [];
    }

    glassCells(state, split = .425) {
      return this.getGeometry(state, split)?.glassCells || [];
    }
  }

  SoloRoomV4.ASSETS = Object.values(plates).flatMap(room => [room.day, room.overcast, room.evening]);
  global.SoloRoomV4 = SoloRoomV4;
  if (typeof module !== 'undefined') module.exports = {SoloRoomV4};
})(typeof window !== 'undefined' ? window : globalThis);
