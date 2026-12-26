'use strict';

// Paint a terrain chart from the island height field. Draw changing items separately.
const chart = document.createElement('canvas'),
  side = 600,
  unit = side / 120;
chart.width = chart.height = side;
const cx = (x) => side / 2 + x * unit;
const terrainPaint = [];
function paintChart() {
  const c = chart.getContext('2d');
  if (terrainPaint[region]) {
    c.drawImage(terrainPaint[region], 0, 0);
    return;
  }
  let image = c.createImageData(side, side),
    bytes = image.data;
  let shades = [
    0x2397bf, 0x33b6c8, 0x6adcd2, 0xd4f8e0, 0xffdb8a, 0xf4be69, 0xb4db65, 0x82c65b, 0x59ad68, 0x699e80,
    0x728a92, 0xb4cbd0, 0xf1fbff, 0xa580cf, 0xffdf8f,
  ];
  for (let j = 0; j < side; j++)
    for (let i = 0; i < side; i++) {
      let x = (i - 300) / unit,
        z = (j - 300) / unit,
        h = ground(x, z),
        d = shore(x, z),
        k = 4 * (j * side + i);
      let region =
        d < -5
          ? 0
          : d < -2
            ? 1
            : d < 1.6
              ? 2
              : d < 2.6
                ? 3
                : d < 6
                  ? 4
                  : d < 7
                    ? 5
                    : cave(x, z)
                      ? 13
                      : h > 14
                        ? 12
                        : h > 11
                          ? 11
                          : h > 7
                            ? 10
                            : h > 4
                              ? 9
                              : h > 2.9
                                ? 8
                                : h > 2
                                  ? 7
                                  : 6;
      let col = regionPalette(shades, region),
        l =
          region < 4
            ? sin(j * 0.077) * 4
            : sin(i * 0.093 + j * 0.17) * 2 + clamp(ground(x + 0.3, z + 0.3) - h, -0.34, 0.34) * 46;
      bytes[k] = (col >> 16) + l;
      bytes[k + 1] = ((col >> 8) & 255) + l;
      bytes[k + 2] = (col & 255) + l;
      bytes[k + 3] = 255;
    }
  c.putImageData(image, 0, 0);
  c.lineJoin = 'round';
  c.lineCap = 'round';
  const line = (points, color, w) => {
    c.strokeStyle = color;
    c.lineWidth = w;
    c.beginPath();
    for (let [x, z] of points) c.lineTo(x, z);
    c.stroke();
  };
  for (let i = 0; i < 200; i++) {
    let x = (i * 157) % 592,
      z = (i * 213) % 588;
    if (shore((x - 300) / 5, (z - 300) / 5) > -3) continue;
    line(
      [
        [x, z],
        [x + 5, z + 2],
        [x + 11, z],
        [x + 16, z + 2],
      ],
      '#a7fafa70',
      2,
    );
  }
  function poly(coords, fill) {
    c.beginPath();
    for (let q of coords) c.lineTo(...q);
    c.closePath();
    c.fillStyle = fill;
    c.fill();
  }
  for (let o of blockers) {
    let x = cx(o.x),
      y = cx(o.z);
    if (o.type === 'wood') {
      line(
        [
          [x, y],
          [x, y + 5],
        ],
        '#7c683b',
        3,
      );
      poly(
        [
          [x - 6, y + 2],
          [x + 6, y + 2],
          [x, y - 11],
        ],
        '#287a53',
      );
      poly(
        [
          [x - 5, y - 2],
          [x + 4, y - 2],
          [x, y - 11],
        ],
        '#4b9954',
      );
    } else if (o.r > 2 && o.z < -12) {
      poly(
        [
          [x - 14, y + 6],
          [x + 14, y + 6],
          [x, y - 18],
        ],
        '#536d88',
      );
      poly(
        [
          [x - 14, y + 6],
          [x, y + 6],
          [x, y - 18],
        ],
        '#91a8b7',
      );
      poly(
        [
          [x - 6, y - 8],
          [x - 3, y - 6],
          [x, y - 9],
          [x + 6, y - 7],
          [x, y - 18],
        ],
        '#f7fbff',
      );
    } else if (o.type === 'stone') {
      c.fillStyle = '#748582';
      c.fillRect(x - 2, y - 2, 5, 4);
    }
  }
  let route = [];
  for (let z = 40; z >= -32; z--) route.push([cx(trail(z)), cx(z)]);
  line(route, '#ba8343', 11);
  line(route, '#ffe7a4', 7);
  c.setLineDash([5, 8]);
  line(route, '#c48552', 2);
  c.setLineDash([]);
  for (let [name, x, z] of region
    ? [
        [regions[region].peak.toUpperCase(), region === 1 ? 10 : -9, -38],
        [regions[region].middle.toUpperCase(), 0, -6],
        [regions[region].port.toUpperCase(), 0, 46],
      ]
    : [
        ['CLOUDPEAK', 6, -40],
        ['CRYSTAL CAVES', -17, -11],
        ['FERNWOOD', 0, 13],
        ['SUNRISE BEACH', -1, 46],
      ]) {
    c.font = '19px Lilita';
    c.textAlign = 'center';
    c.strokeStyle = '#253e53';
    c.lineWidth = 5;
    c.strokeText(name, cx(x), cx(z));
    c.fillStyle = '#fff9dc';
    c.fillText(name, cx(x), cx(z));
  }
  c.save();
  c.translate(49, 62);
  c.fillStyle = '#fffce3';
  c.font = '20px Lilita';
  c.textAlign = 'center';
  c.fillText('N', 0, -28);
  for (let i = 0; i < 4; i++) {
    poly(
      [
        [-7, 0],
        [0, -25],
        [7, 0],
      ],
      '#fffacd',
    );
    poly(
      [
        [0, 0],
        [0, -25],
        [7, 0],
      ],
      '#175476',
    );
    c.rotate(PI / 2);
  }
  c.restore();
  const base = chart.cloneNode(false);
  base.getContext('2d').drawImage(chart, 0, 0);
  terrainPaint[region] = base;
}
function drawMap(c, big = false) {
  const center = played ? P : saved || start,
    angle = played ? yaw : saved?.yaw || 0;
  c.save();
  c.scale(c.canvas.width / side, c.canvas.height / side);
  c.drawImage(chart, 0, 0);
  const pin = (x, y, r, fill, edge = '#163047') => {
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.fillStyle = fill;
    c.fill();
    c.strokeStyle = edge;
    c.lineWidth = big ? 2.6 : 5;
    c.stroke();
  };
  let q = big ? selection?.point : walking ? destination.point : tracked(goals()).point;
  if (q && (!big || !selection.done)) {
    c.beginPath();
    c.moveTo(cx(center.x), cx(center.z));
    if (walking) for (let v of path) c.lineTo(cx(v.x), cx(v.z));
    c.lineTo(cx(q.x), cx(q.z));
    c.lineWidth = big ? 5 : 9;
    c.setLineDash([8, 9]);
    c.strokeStyle = '#162e4e';
    c.stroke();
    c.setLineDash([]);
    pin(cx(q.x), cx(q.z), big ? 13 : 24, '#ffb321', '#fff7a4');
  }
  for (let item of played ? structures : saved?.buildings || []) {
    let r = big ? 6 : 11,
      x = cx(item.x),
      y = cx(item.z);
    c.fillStyle = '#7d3423';
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
    c.fillStyle = '#fff0c1';
    c.fillRect(x - r + 2, y - r + 2, 2 * r - 4, 2 * r - 4);
  }
  if (!big) {
    for (let [i, s] of sites.entries())
      pin(cx(s.x), cx(s.z), i >= 3 ? 10 : 14, found(s) ? '#21dcad' : i >= 3 ? '#ffc735' : '#ddafff');
    for (let [i, s] of dens.entries()) if (!helped(i)) pin(cx(s.x), cx(s.z), 12, '#fff1c1');
    for (let [i, s] of guarded.entries()) pin(cx(s.x), cx(s.z), 16, wins[i] ? '#21dcad' : '#ff6752');
  }
  for (let [i, o] of outposts.entries())
    if (!(feathers & collectionBit(i))) {
      let x = cx(o.x),
        y = cx(o.z);
      c.save();
      c.translate(x, y);
      c.rotate(0.61);
      c.fillStyle = '#ffdc3d';
      c.strokeStyle = '#65441e';
      c.lineWidth = big ? 2 : 4;
      c.beginPath();
      c.ellipse(0, 0, big ? 5 : 7, big ? 10 : 13, 0, 0, TAU);
      c.fill();
      c.stroke();
      c.restore();
    }
  let scale = big ? 1 : 1.55;
  c.translate(cx(center.x), cx(center.z));
  c.rotate(angle);
  c.scale(scale, scale);
  c.beginPath();
  c.moveTo(0, -17);
  c.lineTo(11, 12);
  c.lineTo(0, 7);
  c.lineTo(-11, 12);
  c.closePath();
  c.fillStyle = 'white';
  c.fill();
  c.strokeStyle = '#0c3545';
  c.lineWidth = 3.5;
  c.stroke();
  c.restore();
}
function showMap() {
  if (!played && saved?.region) startGame();
  selection = tracked(goals());
  if (selection.key === 'all') selection = siteGoal(8);
  panel(
    played ? 'map' : 'helpTitle',
    'Map & goals',
    `
 <div id="atlas">
  <div class="mapColumn">
   <div id="islandMap">
    <canvas id="chart" width="600" height="600"></canvas>
    ${atlasSites.map((q, i) => '<button data-do="pin-' + i + '" aria-label="' + q.name + '" title="' + q.name + '" style="left:' + cx(q.x) / 6 + '%;top:' + cx(q.z) / 6 + '%" class="mapPin p' + i + '">' + icon(i < 3 ? 'sun' : i < 6 ? 'catch' : i < 8 ? 'bell' : i === 8 ? 'home' : 'pet') + '</button>').join('')}
   </div>
   <div class="legend">${[
     ['sun', 'Beacon'],
     ['catch', 'Treasure'],
     ['bell', 'Guardian'],
     ['pet', 'Friend'],
   ]
     .map(([k, n]) => '<span>' + icon(k) + n + '</span>')
     .join('')}</div>
   <small class="plumeNote">Gold marks show plumes · ${featherCount()} of 3 found here</small>
   <button id="prize" data-do="voyage">${icon('ship')}Islands & treasures · ${treasureCount()}/7</button>
  </div>
  <div id="journal">
   <div class="row"><h3>${regions[region].name}</h3><span id="score"></span></div>
   <div id="questList"></div>
   <div id="destination"></div>
  </div>
 </div>`,
  );
  renderAtlas();
}
function selectGoal(i) {
  selection = goals()[i];
  renderAtlas();
}
function selectSite(i) {
  selection = siteGoal(i);
  renderAtlas();
}
function renderAtlas() {
  const all = goals(),
    q = selection;
  label('score', all.filter((g) => g.done).length + ' of ' + all.length + ' complete');
  $('questList').innerHTML = all
    .map(
      (g, i) =>
        '<button class="quest ' +
        (g.done ? 'done ' : '') +
        (q.key === g.key ? 'chosen' : '') +
        '" data-do="goal-' +
        i +
        '"><span>' +
        (g.done ? '✓' : i + 1) +
        '</span>' +
        g.name +
        '<small>' +
        (region
          ? ''
          : i >= 6
            ? [litCount(), chests.filter(found).length, (played ? roster : saved?.roster || []).length][
                i - 6
              ] + '/3'
            : g.done
              ? 'Done'
              : '') +
        '</small></button>',
    )
    .join('');
  for (let [i, s] of atlasSites.entries()) {
    let marker = buttonFor('pin-' + i);
    marker.classList.toggle(
      'achieved',
      i < 6 ? found(s) : i < 8 ? (played ? wins : saved?.wins || wins)[i - 6] : i > 8 && helped(i - 9),
    );
    marker.classList.toggle('chosen', q.point === s);
  }
  let d = q.point ? Math.ceil(dist(q.point, played ? P : saved || start)) : 0;
  $('destination').innerHTML =
    '<div class="row"><b>' +
    q.name +
    '</b><small>' +
    (q.done ? 'Complete' : d ? d + ' m' : '') +
    '</small></div><p>' +
    q.hint +
    '</p><div class="routeActions">' +
    (q.done
      ? ''
      : q.travel
        ? option('travel', 'Fast travel', 'special', 'gold')
        : option('track', played ? 'Track goal' : saved ? 'Track goal' : 'Start tracking', 'diamond') +
          (played && q.point ? option('walk', 'Walk there', 'play', 'gold') : '')) +
    '</div>';
  drawMap($('chart').getContext('2d'), true);
}
