// Working models for the product pages: geometry, schedules and arithmetic in code, SVG and CSS out.
// No JavaScript reaches the site. `node tools/build-models.mjs` writes the fragments into the pages.
import fs from 'node:fs';

export const r1 = (n) => String(Math.round(n * 10) / 10);
const pts = (a) => a.map(([x, y]) => `${r1(x)},${r1(y)}`).join(' ');
const poly = (a, c, extra = '') => `<polygon class="${c}" points="${pts(a)}"${extra}/>`;
const line = (a, c) => `<polyline class="${c}" points="${pts(a)}"/>`;
const text = (x, y, s, c = '', anchor = '') => `<text x="${r1(x)}" y="${r1(y)}"${c ? ` class="${c}"` : ''}${anchor ? ` text-anchor="${anchor}"` : ''}>${s}</text>`;
const rect = (x, y, w, h, c, rx = 0) => `<rect class="${c}" x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}"${rx ? ` rx="${rx}"` : ''}/>`;

/** One model: native radios choose a step, CSS moves --t, every note stays in the document. */
export function figure({ id, legend, steps, stage, caption, label, start }) {
  return `<figure class="model model-${id}">
  <div class="stage" role="img" aria-label="${label}">
${stage}
  </div>
  <fieldset class="steps"><legend>${legend}</legend>
${steps.map((s, i) => `    <input type="radio" name="${id}" id="${id}-${i + 1}" class="s${i + 1}"${start === i + 1 ? ' checked' : ''}><label for="${id}-${i + 1}">${s.name}</label>`).join('\n')}
  </fieldset>
  <div class="notes">
${steps.map((s, i) => `    <p class="n${i + 1}">${s.note}</p>`).join('\n')}
  </div>
  <figcaption>${caption}</figcaption>
</figure>`;
}

/* Quire: an eight-page booklet from two sheets ------------------------------------------- */

/** Saddle-stitch imposition for n pages (a multiple of 4). Each sheet: front [left, right], back [left, right]. */
export function saddle(n) {
  if (n % 4) throw new Error('page count must be a multiple of 4');
  return Array.from({ length: n / 4 }, (_, s) => ({ front: [n - 2 * s, 1 + 2 * s], back: [2 + 2 * s, n - 1 - 2 * s] }));
}
/** The leaves of the folded booklet in reading order: [recto, verso] and the sheet each half belongs to. */
export function leaves(n) {
  const sheets = saddle(n);
  const out = [];
  sheets.forEach((s, i) => out.push({ recto: s.front[1], verso: s.back[0], sheet: i + 1 }, { recto: s.back[1], verso: s.front[0], sheet: i + 1 }));
  return out.sort((a, b) => a.recto - b.recto);
}
/**
 * One thread across all pages. It crosses each page edge exactly once, loops inside every page and drifts up
 * and down, so any two pages out of order visibly fail to meet.
 */
export function thread(pages, w = 100, h = 141) {
  const p = [];
  for (let i = 0; i <= pages * 120; i++) {
    const u = i / 120, f = u * 2 * Math.PI;
    const loop = 21 + 5 * Math.sin(u * 1.9);
    const rise = h * (0.15 + 0.06 * Math.sin(u * 2.3 + 1));
    const drift = h * (0.57 + 0.17 * Math.sin(u * 2.05 + 0.4));
    p.push([u * w + loop * Math.sin(f), drift - rise * Math.cos(f)]);
  }
  return p;
}
export function threadSvg(pages = 8) {
  const d = thread(pages);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pages * 100} 141" width="${pages * 100}" height="141" preserveAspectRatio="none"><polyline points="${pts(d)}" fill="none" stroke="#a63a2a" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/></svg>\n`;
}
export function quire() {
  const L = leaves(8);
  const stage = `    <div class="bench"><div class="booklet">
${L.map((l, i) => `      <div class="page l${i + 1} sheet${l.sheet}" data-leaf="${l.recto}/${l.verso}"><span class="recto p${l.recto}">${l.recto}</span><span class="verso p${l.verso}">${l.verso}</span></div>`).join('\n')}
    </div></div>`;
  return figure({
    id: 'fold', legend: 'Fold the booklet', label: 'Two sheets of paper, printed on both sides, nest and fold into an eight-page booklet. A red thread drawn across all eight pages joins up once the pages are in order.', stage,
    steps: [
      { name: 'Fronts', note: 'Sheet 1 prints page 8 beside page 1. Sheet 2 prints 6 beside 3. The red thread is one line across the whole book, so here it looks cut up.' },
      { name: 'Backs', note: 'Turn both sheets over. Page 2 is behind 1, and 7 is behind 8. On the second sheet, 4 and 5 already meet.' },
      { name: 'Nest', note: 'Lay sheet 2 inside sheet 1, with 4 and 5 facing up.' },
      { name: 'Fold', note: 'Fold both sheets together. Page 1 comes out on top.' },
      { name: 'Read', note: 'Staple through the fold and open it. The pages run from 1 to 8 and the thread is whole again.' },
    ],
    caption: 'A working diagram of an eight-page booklet. Quire works out the same page order for longer books and other bindings.',
  });
}

/* Castling: two full devices, one free space each ------------------------------------------ */

/** Swap n pieces each way between two devices of `slots` slots. Copy, check, then free. */
export function swapPlan(n = 8, slots = 9) {
  const pc = Array(slots).fill(null), phone = Array(slots).fill(null);
  for (let i = 0; i < n; i++) { pc[i] = `a${i + 1}`; phone[i] = `b${i + 1}`; }
  const freePc = [], freePhone = [];
  for (let i = n; i < slots; i++) { freePc.push(i); freePhone.push(i); }
  const moves = [];
  let peakPc = 0, peakPhone = 0;
  const used = (d) => d.filter(Boolean).length;
  for (let k = 0; k < 2 * n; k++) {
    const toPhone = k % 2 === 0;
    const id = `${toPhone ? 'a' : 'b'}${Math.floor(k / 2) + 1}`;
    const [src, dst, fSrc, fDst] = toPhone ? [pc, phone, freePc, freePhone] : [phone, pc, freePhone, freePc];
    if (!fDst.length) throw new Error('no free space for the next piece');
    const from = src.indexOf(id), to = fDst.shift();
    dst[to] = id; // copied: it exists on both sides until it has been checked
    peakPc = Math.max(peakPc, used(pc)); peakPhone = Math.max(peakPhone, used(phone));
    src[from] = null; fSrc.push(from);
    moves.push({ id, toPhone, from, to });
  }
  return { moves, pc, phone, peakPc, peakPhone, slots };
}
const CELL = 56, GAP = 7, TRAY_Y = 58, PC_X = 30, PH_X = 480 - 30 - (3 * CELL + 2 * GAP);
const slotXY = (x0, i) => [x0 + (i % 3) * (CELL + GAP), TRAY_Y + Math.floor(i / 3) * (CELL + GAP)];
export function castling() {
  const plan = swapPlan();
  const tray = (x0, c) => Array.from({ length: plan.slots }, (_, i) => { const [x, y] = slotXY(x0, i); return rect(x, y, CELL, CELL, `slot ${c}`, 5); }).join('');
  const box = (id, x, y, c) => `<g class="piece ${id[0]} ${c} ${id}"><rect x="${r1(x)}" y="${r1(y)}" width="${CELL}" height="${CELL}" rx="5"/>${text(x + CELL / 2, y + CELL / 2 + 6, id.toUpperCase(), '', 'middle')}</g>`;
  const at = (m) => [slotXY(m.toPhone ? PC_X : PH_X, m.from), slotXY(m.toPhone ? PH_X : PC_X, m.to)];
  const over = Array.from({ length: 7 }, (_, i) => rect(PH_X - 2 + (i % 4) * 47, 262 + Math.floor(i / 4) * 36, 40, 30, 'nofit', 4)).join('');
  const stage = `    <svg viewBox="0 0 480 340" aria-hidden="true" focusable="false">
      <rect class="half-pc" width="240" height="340"/><rect class="half-phone" x="240" width="240" height="340"/>
      ${text(PC_X, 38, 'PC', 'dev on-pc')}${text(PH_X, 38, 'Phone', 'dev on-phone')}
      ${tray(PC_X, 'on-pc')}${tray(PH_X, 'on-phone')}
      ${plan.moves.map((m) => box(m.id, ...at(m)[0], 'orig')).join('')}
      ${plan.moves.map((m) => box(m.id, ...at(m)[0], 'copy')).join('')}
      <g class="overflow">${over}</g>
      <g class="room">${text(PC_X, 284, 'Room to spare', 'on-pc')}${text(PC_X, 306, '1 piece', 'big on-pc')}${text(PH_X, 284, 'Room to spare', 'on-phone')}${text(PH_X, 306, '1 piece', 'big on-phone')}</g>
      <g class="overflow">${text(PC_X, 284, 'Copy A first and', 'on-pc')}${text(PC_X, 306, '7 of 8 don’t fit', 'big on-pc')}</g>
    </svg>`;
  return figure({
    id: 'castling', legend: 'Swap two folders', stage,
    label: 'A PC holding folder A and a phone holding folder B, eight pieces each, with one free space on each side. Pieces cross one at a time until the folders have changed places.',
    steps: [
      { name: 'Before', note: 'Folder A fills the PC. Folder B fills the phone. Each side has room for one more piece.' },
      { name: 'Plain copy', note: 'Copying all of A to the phone first needs room for eight pieces, and there is room for one.' },
      { name: 'Halfway', note: 'Castling copies one piece, reads the copy back to check it, then deletes that original. The space it frees takes the next piece.' },
      { name: 'Swapped', note: 'After sixteen moves the folders have changed places. Neither side ever held more than nine pieces.' },
    ],
    caption: 'A diagram with eight pieces each way. In the app a piece is about 1 GB, and Castling keeps 10 GiB on the PC and 5 GiB on the phone in reserve.',
  });
}
export function castlingCss() {
  return swapPlan().moves.map((m, k) => {
    const [[x0, y0], [x1, y1]] = [slotXY(m.toPhone ? PC_X : PH_X, m.from), slotXY(m.toPhone ? PH_X : PC_X, m.to)];
    return `.model-castling .${m.id} { --s: ${k}; --dx: ${r1(x1 - x0)}; --dy: ${r1(y1 - y0)}; }`;
  }).join('\n');
}

/* AFK AI: what stays on the PC and what crosses its edge ------------------------------------ */

const iso = ([x, y, z]) => [240 + (x - y) * 0.866, 196 + (x + y) * 0.5 - z];
/** An isometric slab: top face plus the two visible sides. */
export function slab(x, y, z, w, d, h, c) {
  const P = (a, b, e) => iso([a, b, e]);
  return `<g class="slab ${c}">${poly([P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z - h), P(x, y + d, z - h)], 'side-l')}${poly([P(x + w, y + d, z), P(x + w, y, z), P(x + w, y, z - h), P(x + w, y + d, z - h)], 'side-r')}${poly([P(x, y, z), P(x + w, y, z), P(x + w, y + d, z), P(x, y + d, z)], 'top')}</g>`;
}
export function afk() {
  const W = 104, D = 88, x = -W / 2 - 14, y = -D / 2 - 6 + 14;
  const L = [['gpu', -52, 'Graphics card'], ['ollama', 6, 'Ollama + model'], ['webui', 64, 'Open WebUI'], ['browser', 122, 'Your browser']];
  const Z = Object.fromEntries(L.map(([c, z]) => [c, z]));
  const cells = Array.from({ length: 25 }, (_, i) => { const a = x + 20 + (i % 5) * 16, b = y + 14 + Math.floor(i / 5) * 15; return poly([[a - 5, b - 5], [a + 5, b - 5], [a + 5, b + 5], [a - 5, b + 5]].map(([p, q]) => iso([p, q, Z.gpu])), 'cell'); }).join('');
  const names = L.map(([, z, s]) => { const [lx, ly] = iso([x, y + D, z]); const from = 26 + s.length * 8.2; return `${text(14, ly + 5, s, 'name')}${from < lx - 14 ? `<path class="lead" d="M${r1(from)} ${r1(ly)}H${r1(lx - 5)}"/>` : ''}`; }).join('');
  // The message goes down through the front corner of every layer, and the answer comes back beside it.
  const at = (z, k) => iso([x + W - 20 - k * 24, y + D - 20 + k * 0, z]);
  const down = L.map(([, z]) => at(z, 0)).reverse(), up = L.map(([, z]) => at(z, 1));
  const right = (z) => iso([x + W, y, z]);
  const dots = Array.from({ length: 7 }, (_, i) => { const f = i / 6; return `<circle class="tok" cx="${r1(up[0][0])}" cy="${r1(up[0][1] + (up[3][1] - up[0][1]) * f)}" r="4.5"/>`; }).join('');
  const inbound = (z, s) => { const [rx, ry] = right(z); return `<path class="path" d="M456 ${r1(ry)}H${r1(rx + 16)}"/><path class="head" d="M${r1(rx + 6)} ${r1(ry)}l15-8v16z"/>${text(404, ry - 14, s, 'flow', 'middle')}`; };
  const [wx, wy] = right(Z.webui);
  const stage = `    <svg viewBox="0 0 480 340" aria-hidden="true" focusable="false">
      ${rect(-10, -10, 356, 360, 'home')}<path class="edge" d="M346 0V340"/>
      ${text(14, 30, 'Your PC', 'zone')}${text(362, 30, 'Internet', 'zone')}
      ${L.map(([c, z]) => slab(x, y, z, W, D, 9, c) + (c === 'gpu' ? cells : '')).join('')}
      ${names}
      <g class="go go-chat">${line(down, 'path')}${line(up, 'path back')}${dots}</g>
      <g class="go go-setup">${inbound(Z.webui, 'App parts')}${inbound(Z.ollama, 'Model files')}</g>
      <g class="go go-search"><path class="path" d="M${r1(wx + 6)} ${r1(wy - 8)}H446"/><path class="head" d="M460 ${r1(wy - 8)}l-15-8v16z"/>${text(404, wy - 22, 'Search text', 'flow', 'middle')}<path class="path back" d="M456 ${r1(wy + 12)}H${r1(wx + 16)}"/><path class="head back-head" d="M${r1(wx + 6)} ${r1(wy + 12)}l15-8v16z"/>${text(404, wy + 36, 'Results', 'flow', 'middle')}</g>
    </svg>`;
  return figure({
    id: 'afk', start: 1, legend: 'What crosses the edge of your PC', stage,
    label: 'Four layers inside a PC: your browser, Open WebUI, Ollama with the model, and the graphics card. A line marks the edge of the PC, with the internet on the other side.',
    steps: [
      { name: 'First setup', note: 'Setup downloads the runtime and a model. That is several gigabytes coming in, so check your free space first.' },
      { name: 'Local chat', note: 'You type in a browser tab at 127.0.0.1. Open WebUI passes the text to Ollama, and the model answers using your own graphics card.' },
      { name: 'Web search on', note: 'If you turn on web search, your search text goes to outside services and the results come back. It is optional.' },
    ],
    caption: 'A diagram of the parts AFK AI sets up. During setup the runtime can listen on your network until the final firewall check, so use a network you trust.',
  });
}

/* ValClips: a recording becomes a timeline, a ranking and an edit --------------------------- */

const rng = (seed) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
/** An invented match: 21 rounds, each with a length and events at seconds from the start. */
export function match(seed = 41) {
  const rand = rng(seed); let t = 0; const rounds = [];
  for (let i = 0; i < 21; i++) {
    const len = 62 + rand() * 62, kills = [], n = Math.floor(rand() * 2.7);
    for (let k = 0; k < n; k++) kills.push(t + 24 + rand() * (len - 34));
    const death = rand() < 0.62 ? t + 34 + rand() * (len - 38) : null;
    rounds.push({ i, from: t, to: t + len, won: rand() < 0.54, kills: kills.sort((a, b) => a - b), death });
    t += len + 9;
  }
  const big = [[4, 3], [11, 4], [17, 2]];
  for (const [r, n] of big) { const R = rounds[r]; const s = R.from + 40; R.kills = Array.from({ length: n }, (_, k) => s + k * (r === 11 ? 5.5 : 3.6)); R.death = null; R.won = true; }
  return { rounds, total: t - 9, stories: [{ r: 11, rank: 1 }, { r: 4, rank: 2 }, { r: 17, rank: 3 }] };
}
export function valclips() {
  const M = match(), X = (s) => 20 + (s / M.total) * 440;
  const rand = rng(9), pickR = M.rounds[11], pa = X(pickR.from), pb = X(pickR.to);
  // A corridor in one-point perspective: the same drawing, small in every cell and large in the first step.
  const corridor = (x, y, w, h, vx, vy, k) => { const c = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], v = [x + w * vx, y + h * vy], m = (p) => [p[0] + (v[0] - p[0]) * k, p[1] + (v[1] - p[1]) * k], i = c.map(m);
    return `${poly([c[0], c[1], i[1], i[0]], 'c1')}${poly([c[1], c[2], i[2], i[1]], 'c2')}${poly([c[2], c[3], i[3], i[2]], 'c3')}${poly([c[3], c[0], i[0], i[3]], 'c2')}${poly(i, 'c4')}`; };
  const frames = M.rounds.map((r) => { const x = X(r.from), w = X(r.to) - x; return corridor(x, 20, w, 54, 0.25 + rand() * 0.5, 0.35 + rand() * 0.25, 0.45 + rand() * 0.35); }).join('');
  const hud = `${rect(176, 118, 128, 18, 'h-box', 3)}${text(190, 132, '7', 'h-t')}${text(240, 132, '1:04', 'h-t', 'middle')}${text(290, 132, '6', 'h-t', 'end')}${rect(332, 118, 118, 14, 'h-box', 3)}${rect(332, 136, 118, 14, 'h-box', 3)}${rect(338, 123, 34, 4, 'h-you')}${rect(408, 123, 36, 4, 'h-bar')}${rect(338, 141, 40, 4, 'h-bar')}${rect(410, 141, 34, 4, 'h-you')}${rect(178, 300, 124, 16, 'h-box', 3)}${text(196, 313, '100', 'h-t')}${text(284, 313, '25', 'h-t', 'end')}<path class="h-x" d="M240 206v10M240 224v10M226 220h10M244 220h10"/>`;
  const big = `<g class="big">${poly([[pa, 76], [pb, 76], [460, 106], [20, 106]], 'zoom')}${corridor(20, 106, 440, 218, 0.56, 0.42, 0.66)}${hud}</g>`;
  const ev = M.rounds.map((r) => rect(X(r.from), 92, X(r.to) - X(r.from) - 1, 20, r.won ? 'won' : 'lost') + r.kills.map((k) => rect(X(k) - 1, 124, 2.2, 28, 'kill')).join('') + (r.death ? rect(X(r.death) - 1, 162, 2.2, 28, 'death') : '')).join('');
  const st = M.stories.map(({ r, rank }) => { const R = M.rounds[r], a = X(R.from) - 1, b = X(R.to); return `<g class="story k${rank}">${rect(a, 14, b - a, 184, 'pick', 2)}<circle cx="${r1((a + b) / 2)}" cy="214" r="12"/>${text((a + b) / 2, 219, rank, 'rank', 'middle')}</g>`; }).join('');
  const cut0 = pickR.kills[0] - 6, cut1 = pickR.kills[3] + 4, E = (s) => 20 + ((s - cut0) / (cut1 - cut0)) * 440;
  const beats = [cut0, ...pickR.kills.slice(1).map((k) => k - 2.2), cut1];
  const edit = beats.slice(0, -1).map((s, i) => rect(E(s), 262, E(beats[i + 1]) - E(s) - 2, 42, i === 3 ? 'beat last' : 'beat', 2)).join('') + pickR.kills.map((k) => rect(E(k) - 1.5, 256, 3, 54, 'kill')).join('');
  const stage = `    <svg viewBox="0 0 480 340" aria-hidden="true" focusable="false">
      ${frames}${big}
      <g class="lanes">${ev}</g>
      <g class="stories">${st}</g>
      <g class="edit">${poly([[pa, 228], [pb, 228], [460, 258], [20, 258]], 'zoom')}${edit}${text(20, 328, 'Setup', 'cut')}${text(460, 328, 'Payoff', 'cut', 'end')}</g>
    </svg>
    <ul class="legend" aria-hidden="true"><li class="k-won">Round won</li><li class="k-lost">Round lost</li><li class="k-kill">Kill</li><li class="k-death">Death</li></ul>`;
  return figure({
    id: 'valclips', start: 1, legend: 'From recording to edit', stage,
    label: 'An invented match drawn as a strip of 21 rounds. Kills, deaths and round results appear below it, three rounds are ranked, and the first becomes a short edit in four beats.',
    steps: [
      { name: 'Recording', note: 'One match runs for half an hour or more. The strip has one cell for each round.' },
      { name: 'Events', note: 'ValClips reads the game’s own display and writes down the rounds, kills and deaths with their times.' },
      { name: 'Stories', note: 'It looks for rounds with a beginning, some trouble and an ending, then ranks them.' },
      { name: 'Edit', note: 'The first pick is cut to its beats. You watch the rendered result before deciding what happens to it.' },
    ],
    caption: 'A diagram of an invented match, with no real players or results in it.',
  });
}

/* DemiMedia: 24 film frames a second on three displays --------------------------------------- */

/** How many refreshes each film frame stays up, and for how long. */
export function cadence(hz, fps = 24, frames = 8) {
  return Array.from({ length: frames }, (_, i) => { const a = Math.ceil((i * hz) / fps - 1e-9), b = Math.ceil(((i + 1) * hz) / fps - 1e-9); return { refreshes: b - a, ms: ((b - a) * 1000) / hz, from: (a * 1000) / hz }; });
}
export function demimedia() {
  const T = 8 * (1000 / 24), X = (ms) => 24 + (ms / T) * 432, Y = (f) => 190 - (f / 8) * 150;
  const group = (hz) => {
    const c = cadence(hz);
    const stair = c.flatMap((f, i) => [[X(f.from), Y(i + 0.5)], [X(f.from + f.ms), Y(i + 0.5)]]);
    const n = Math.round((T * hz) / 1000);
    return `<g class="rate hz${hz}">${line(stair, 'stair')}${c.map((f, i) => rect(X(f.from) + 1, 222, X(f.from + f.ms) - X(f.from) - 2, 44, f.ms > 45 ? 'hold long' : f.ms < 38 ? 'hold short' : 'hold', 2) + text((X(f.from) + X(f.from + f.ms)) / 2, 250, Math.round(f.ms), 'ms', 'middle')).join('')}${Array.from({ length: n + 1 }, (_, i) => rect(X((i * 1000) / hz) - 0.5, 278, 1, 12, 'tick')).join('')}</g>`;
  };
  const stage = `    <svg viewBox="0 0 480 340" aria-hidden="true" focusable="false">
      ${line([[X(0), Y(0)], [X(T), Y(8)]], 'ideal')}
      ${group(60)}${group(120)}${group(144)}
      ${text(24, 30, 'Where the moving object is', 'axis')}${text(24, 214, 'Milliseconds each film frame stays up', 'axis')}${text(24, 316, 'Screen refreshes', 'axis')}
    </svg>`;
  return figure({
    id: 'demimedia', start: 1, legend: 'A 24 fps film on your screen', stage,
    label: 'Eight frames of a 24 frames-per-second film. On a 60 hertz screen the frames are held for 50 and 33 milliseconds in turn. At 120 and 144 hertz every frame is held for 42 milliseconds.',
    steps: [
      { name: '60 Hz', note: '60 doesn’t divide evenly by 24. Frames stay up for 3 refreshes, then 2, so a steady pan speeds up and slows down 12 times a second.' },
      { name: '120 Hz', note: 'Every film frame gets exactly 5 refreshes, about 42 ms. The steps are even and motion looks the way it was shot.' },
      { name: '144 Hz', note: 'Six refreshes for every frame, again about 42 ms each.' },
    ],
    caption: 'Playback arithmetic for exactly 24 fps, not a measurement of DemiMedia. Many films run at 23.976 fps, which drifts slowly against these rates.',
  });
}

/* CurbCheck TO: one invented block, judged by the app's own rule code ------------------------- */

export const curbVerdicts = JSON.parse(fs.readFileSync(new URL('./curb-verdicts.json', import.meta.url), 'utf8'));
export const CURB_BUILD = 'bb16d82';
export function curbcheck() {
  // Oblique view: x runs along the curb in metres, y goes back across the sidewalk, z is up.
  const S = 4.55, P = (x, y, z = 0) => [30 + x * S + y * 2.0, 250 - y * 3.3 - z * 9];
  const Q = (x0, x1, y0, y1, z = 0) => [P(x0, y0, z), P(x1, y0, z), P(x1, y1, z), P(x0, y1, z)];
  const pieces = curbVerdicts.a;
  const states = Object.keys(curbVerdicts);
  const band = pieces.map((p, i) => {
    const cls = states.map((k, n) => `${curbVerdicts[k][i].shown === 'NOT_ALLOWED' ? 'no' : 'check'}${n + 1}`).join(' ');
    return `<g class="curb ${cls}">${poly(Q(p.a + 0.35, p.b - 0.35, 0, 3.2, 0.5), 'top')}${poly([P(p.a + 0.35, 0, 0.5), P(p.b - 0.35, 0, 0.5), P(p.b - 0.35, 0, -0.45), P(p.a + 0.35, 0, -0.45)], 'face')}</g>`;
  }).join('');
  const ticks = Array.from({ length: 10 }, (_, i) => { const [x, y] = P(i * 10, 0, -0.6); return `<path class="tick" d="M${r1(x)} ${r1(y + 3)}v${i % 5 ? 7 : 12}"/>${i % 3 === 0 ? text(x, y + 30, i * 10 + (i ? ' m' : ''), 'm', i ? 'middle' : 'start') : ''}`; }).join('');
  const pole = (x, plate) => { const [a, b] = P(x, 5), [, t] = P(x, 5, 14.6); return `<path class="pole" d="M${r1(a)} ${r1(b)}V${r1(t)}"/><g transform="translate(${r1(a)} ${r1(t)}) scale(1.62)">${plate}</g>`; };
  const arrow = (l, r) => `<path class="arr" d="M${l ? -13 : -9} 33H${r ? 13 : 9}${l ? 'M-8 29l-5 4 5 4' : ''}${r ? 'M8 29l5 4-5 4' : ''}"/>`;
  const plate = (w, h, inner, c = '') => `<rect class="plate-s ${c}" x="${-w / 2}" y="-6" width="${w}" height="${h}" rx="3"/>${inner}`;
  const noP = `<circle class="ban" cx="0" cy="8" r="9"/><path class="banbar" d="M-6.4 1.6L6.4 14.4"/>${text(0, 13, 'P', 'pee', 'middle')}`;
  const permit = plate(50, 46, `${text(0, 7, 'EXCEPT', 'sgn', 'middle')}${text(0, 16, 'BY PERMIT', 'sgn', 'middle')}${arrow(1, 1)}`, 'permit');
  const rush = plate(46, 60, `${noP}${text(0, 29, '4–6 PM', 'sgn', 'middle')}${text(0, 38, 'MON–FRI', 'sgn', 'middle')}<path class="arr" d="M-13 47H13M-8 43l-5 4 5 4M8 43l5 4-5 4"/>`);
  const alt = plate(46, 60, `${noP}${text(0, 29, '16TH–31ST', 'sgn', 'middle')}${text(0, 38, 'OF MONTH', 'sgn', 'middle')}<path class="arr" d="M-13 47H13M-8 43l-5 4 5 4M8 43l5 4-5 4"/>`);
  const [hx, hy] = P(34, 5);
  const hyd = `<g class="hydrant" transform="translate(${r1(hx)} ${r1(hy)})"><path d="M-6 0h12v-4h-2v-15h2v-4h-2a4.5 4.5 0 0 0-9 0h-2v4h2v15h-2z"/><path class="cap" d="M-8.5-14h4v5h-4zM4.500-14h4v5h-4z"/></g>`;
  const dash = Array.from({ length: 9 }, (_, i) => poly(Q(2 + i * 10.5, 7 + i * 10.5, -14.6, -14.1), 'lane')).join('');
  const walk = Array.from({ length: 6 }, (_, i) => poly(Q(-3.4, -0.6, -13 + i * 2.2, -11.9 + i * 2.2), 'zebra')).join('');
  const joints = Array.from({ length: 16 }, (_, i) => line([P(i * 6, 3.2, 0.5), P(i * 6, 11, 0.5)], 'joint')).join('');
  const day = [['Tue 7 July', '2 pm'], ['Tue 7 July', '5 pm'], ['Tue 14 July', '2 pm'], ['Thu 16 July', '2 pm']];
  const stage = `    <svg viewBox="0 0 480 340" aria-hidden="true" focusable="false">
      ${poly(Q(-9, 98, -22, 0, -0.5), 'road')}${dash}${walk}
      ${poly(Q(0, 93, 3.2, 11, 0.5), 'walk')}${joints}
      ${band}${ticks}
      ${hyd}${pole(17, permit)}${pole(47, alt)}${pole(68, rush)}
      ${day.map(([d, h], i) => `<g class="when w${i + 1}">${text(20, 32, h, 'hour')}${text(460, 32, d, 'day', 'end')}</g>`).join('')}
    </svg>
    <ul class="legend" aria-hidden="true"><li class="k-no">Do not end here</li><li class="k-check">Check the signs</li></ul>`;
  return figure({
    id: 'curb', start: 1, legend: 'Pick a time in July', stage,
    label: 'An invented block, 90 metres long, seen from across the street, with a corner, a hydrant, a permit sign, an alternate-side sign and a rush-hour sign. Each stretch of curb is marked “Do not end here” or “Check the signs”.',
    steps: [
      { name: '<span>Tue 7th</span> <span>2 pm</span>', note: 'The corner and the hydrant are out, with or without a sign. So is the 4 to 6 pm stretch, even at 2 pm: a trip can’t end where another restriction is posted.' },
      { name: '<span>Tue 7th</span> <span>5 pm</span>', note: 'The rush-hour sign is now in force. The answer for that stretch was already no.' },
      { name: '<span>Tue 14th</span> <span>2 pm</span>', note: 'No rule in the app’s data closes the alternate-side stretch today, so the answer is “check the signs”. The car could sit there for up to 72 hours, though, and the side switches on the 16th, so the app warns you.' },
      { name: '<span>Thu 16th</span> <span>2 pm</span>', note: 'It’s the 16th, and the alternate-side stretch is out.' },
    ],
    caption: `An invented block. The markings came from running the app’s own rule code (source version <span class="machine">${CURB_BUILD}</span>, not yet in an app you can install) on it. The best answer that version gives is “check the signs”.`,
  });
}

/** Two distances that apply with no sign, drawn to scale from above: metres in, metres out. */
export function distances() {
  const S = 13.4, X = (m) => 14 + m * S, cars = [9.4, 14, 25.4], CAR = 4.4;
  const car = (m) => `<g class="car">${rect(X(m), 116, CAR * S, 1.8 * S, 'body', 6)}${rect(X(m) + 13, 118.500, 9, 1.8 * S - 5, 'glass', 2)}${rect(X(m) + 42, 118.500, 7, 1.8 * S - 5, 'glass', 2)}</g>`;
  const span = (a, b, s) => `<path class="dim" d="M${r1(X(a))} 74V60H${r1(X(b))}V74"/>${text((X(a) + X(b)) / 2, 48, s, 'dimt', 'middle')}`;
  return `<figure class="scale">
  <svg viewBox="0 0 480 176" role="img" aria-label="A curb seen from above, drawn to scale. No car is parked in the first 9 metres from the corner, or within 3 metres either side of a hydrant. Three small cars fill the rest.">
    ${rect(0, 78, 480, 30, 'side')}${rect(0, 108, 480, 68, 'asphalt')}
    ${rect(X(0), 100, 9 * S, 9, 'out')}${rect(X(19), 100, 6 * S, 9, 'out')}
    ${rect(X(0), 112, 9 * S, 34, 'zone')}${rect(X(19), 112, 6 * S, 34, 'zone')}
    ${Array.from({ length: 4 }, (_, i) => rect(-6 + i * 0, 112 + i * 16, 16, 8, 'bar')).join('')}
    ${cars.map(car).join('')}
    <circle class="hyd" cx="${r1(X(22))}" cy="91" r="6"/>
    ${span(0, 9, '9 m')}${span(19, 22, '3 m')}${span(22, 25, '3 m')}
  </svg>
  <figcaption>Drawn to scale, with cars 4.4 metres long.</figcaption>
</figure>`;
}

export const MODELS = { distances,  fold: quire, castling, afk, valclips, demimedia, curb: curbcheck };
