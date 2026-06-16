// 导出决策树 SVG（带循环高亮动画），用于 README 预览

const fs = require("fs");

// ==================== 路线数据 ====================
const routes = {
  "ending-nagi":    { character: "阳见惠凪",   color: "#e11d48", isNG: false },
  "ending-mochi":   { character: "岛越月望",   color: "#ca8a04", isNG: false },
  "ending-anju":    { character: "隐杏珠",     color: "#16a34a", isNG: false },
  "ending-ririko":  { character: "二见原莉莉子", color: "#2563eb", isNG: false },
  "ending-miku":    { character: "砾川美玖",   color: "#9333ea", isNG: true  },
  "ending-nanaka":  { character: "茶园那优花", color: "#ea580c", isNG: true  },
  "ending-normal":  { character: "Normal End", color: "#6b7280", isNG: false },
};

// ==================== 决策树节点 ====================
const tree = [
  { id: "1-5",     q: "告诉谁？",       opts: ["阳见同学", "莉莉子同学"],       next: ["2-5-a", "2-5-b"],     layer: 0 },
  { id: "2-5-a",   q: "喜欢什么？",     opts: ["自己寻找", "询问本人"],         next: ["3-3-a", "3-3-b"],     layer: 1 },
  { id: "2-5-b",   q: "喜欢什么？",     opts: ["自己寻找", "询问本人"],         next: ["3-3-a", "3-3-b"],     layer: 1 },
  { id: "3-3-a",   q: "没问题吗？",     opts: ["自己坚持", "寻求帮助"],         next: ["5-3-1a", "5-3-1b"],   layer: 2 },
  { id: "3-3-b",   q: "没问题吗？",     opts: ["自己坚持", "寻求帮助"],         next: ["5-3-1a", "5-3-1b"],   layer: 2 },
  { id: "5-3-1a",  q: "在意？",         opts: ["冰咖啡", "冰茶"],               next: ["5-3-2a", "5-3-2b"],   layer: 3 },
  { id: "5-3-1b",  q: "在意？",         opts: ["冰咖啡", "冰茶"],               next: ["5-3-2a", "5-3-2b"],   layer: 3 },
  { id: "5-3-2a",  q: "关于月望？",     opts: ["听取意见", "继续思考"],         next: ["save1", "save2"],     layer: 4 },
  { id: "5-3-2b",  q: "联络？",         opts: ["现在联系", "之后联系"],         next: ["save2", "save3"],     layer: 4 },
  { id: "save1",   q: "浴衣？(Save1)",  opts: ["惠凪", "月望"],                 next: [],                     layer: 5 },
  { id: "save2",   q: "浴衣？(Save2)",  opts: ["惠凪", "月望", "惠凪/月望"],    next: [],                     layer: 5 },
  { id: "save3",   q: "浴衣？(Save3)",  opts: ["隐杏珠", "莉莉子", "惠凪/月望"],next: [],                     layer: 5 },
];

const endingLinks = [
  { from: "save1", opt: 0, ending: "ending-nagi"   },
  { from: "save1", opt: 1, ending: "ending-mochi"  },
  { from: "save2", opt: 0, ending: "ending-nagi"   },
  { from: "save2", opt: 1, ending: "ending-mochi"  },
  { from: "save2", opt: 2, ending: "ending-miku"   },
  { from: "save3", opt: 0, ending: "ending-anju"   },
  { from: "save3", opt: 1, ending: "ending-ririko" },
  { from: "save3", opt: 2, ending: "ending-nanaka" },
];

// ==================== 路线高亮定义（与 index.html 一致）====================
function getRouteHL(endingId) {
  const nodes = new Set();
  const edges = new Set();
  const endingEdges = new Set(); // endingLinks 的索引

  const isGroup1 = (endingId === "ending-nagi" || endingId === "ending-mochi");

  if (isGroup1) {
    ["1-5", "2-5-a", "3-3-a", "5-3-1a", "5-3-2a", "save1", "save2"].forEach(n => nodes.add(n));
    ["1-5|0|2-5-a", "2-5-a|0|3-3-a", "3-3-a|0|5-3-1a", "5-3-1a|0|5-3-2a",
     "5-3-2a|0|save1", "5-3-2a|1|save2"].forEach(e => edges.add(e));
  } else {
    ["1-5", "2-5-b", "3-3-b", "5-3-1b", "5-3-2b"].forEach(n => nodes.add(n));
    ["1-5|1|2-5-b", "2-5-b|1|3-3-b", "3-3-b|1|5-3-1b", "5-3-1b|1|5-3-2b",
     "5-3-2b|1|save3"].forEach(e => edges.add(e));
    if (endingId === "ending-miku") {
      nodes.add("save2");
      edges.add("5-3-2b|0|save2");
    } else {
      nodes.add("save3");
      edges.add("5-3-2b|1|save3");
    }
  }

  // 找到该结局的 endingLink 索引
  endingLinks.forEach((link, i) => {
    if (link.ending === endingId) endingEdges.add(i);
  });

  return { nodes, edges, endingEdges };
}

// ==================== 布局计算 ====================
const NODE_W = 130, NODE_H = 44, COL_GAP = 170, ROW_GAP = 56, PAD = 40;
const ENDING_W = 110, ENDING_H = 36, endingGap = 14;

const layers = [];
for (const node of tree) {
  if (!layers[node.layer]) layers[node.layer] = [];
  layers[node.layer].push(node);
}

const maxLayerSize = Math.max(...layers.map(l => l.length));
const totalH = maxLayerSize * NODE_H + (maxLayerSize - 1) * ROW_GAP;
const endingX = PAD + layers.length * COL_GAP;
const endingList = Object.keys(routes);
const endingsTotalH = endingList.length * ENDING_H + (endingList.length - 1) * endingGap;
const svgW = endingX + ENDING_W + PAD;
const svgH = Math.max(totalH, endingsTotalH) + PAD * 2;

const pos = {};
for (let l = 0; l < layers.length; l++) {
  const layer = layers[l];
  const layerH = layer.length * NODE_H + (layer.length - 1) * ROW_GAP;
  const startY = (svgH - layerH) / 2;
  for (let i = 0; i < layer.length; i++) {
    pos[layer[i].id] = { x: PAD + l * COL_GAP, y: startY + i * (NODE_H + ROW_GAP) };
  }
}

const endingStartY = (svgH - endingsTotalH) / 2;
const endingPos = {};
for (let i = 0; i < endingList.length; i++) {
  endingPos[endingList[i]] = { x: endingX, y: endingStartY + i * (ENDING_H + endingGap) };
}

// ==================== 生成 SVG ====================
// 动画路线（6条角色路线，跳过 Normal End）
const animRoutes = ["ending-nagi", "ending-mochi", "ending-anju", "ending-ririko", "ending-miku", "ending-nanaka"];
const DURATION = 18; // 总循环 18 秒，每条路线 3 秒

let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${svgW}" height="${svgH}" viewBox="0 0 ${svgW} ${svgH}" style="font-family: 'Microsoft YaHei', sans-serif;">\n`;

// CSS 动画
svg += `<style>\n`;
svg += `  text { dominant-baseline: middle; }\n`;
for (let r = 0; r < animRoutes.length; r++) {
  const startPct = (r / animRoutes.length * 100).toFixed(2);
  const endPct = ((r + 1) / animRoutes.length * 100).toFixed(2);
  const fade = 1.5; // 淡入淡出占比
  const fadeInEnd = (parseFloat(startPct) + fade).toFixed(2);
  const fadeOutStart = (parseFloat(endPct) - fade).toFixed(2);
  svg += `  .hl-${r} { animation: hl-${r} ${DURATION}s infinite; opacity: 0; }\n`;
  svg += `  @keyframes hl-${r} {\n`;
  svg += `    ${startPct}%, ${fadeInEnd}% { opacity: 0; }\n`;
  svg += `    ${fadeInEnd}%, ${fadeOutStart}% { opacity: 1; }\n`;
  svg += `    ${fadeOutStart}%, ${endPct}% { opacity: 0; }\n`;
  svg += `    ${endPct}%, 100% { opacity: 0; }\n`;
  svg += `  }\n`;
}
svg += `  @media (prefers-reduced-motion: reduce) {\n`;
for (let r = 0; r < animRoutes.length; r++) {
  svg += `    .hl-${r} { animation: none; opacity: 0; }\n`;
}
svg += `    .hl-0 { opacity: 1; }\n`;
svg += `  }\n`;
svg += `</style>\n`;

// 背景
svg += `  <rect width="${svgW}" height="${svgH}" fill="#fff"/>\n`;

// ===== 底层：灰色树连线 =====
for (const node of tree) {
  const from = pos[node.id];
  for (let i = 0; i < node.next.length; i++) {
    const to = pos[node.next[i]];
    if (!to) continue;
    const cpx = (from.x + NODE_W + to.x) / 2;
    svg += `  <path d="M${from.x + NODE_W} ${from.y + NODE_H/2} C${cpx} ${from.y + NODE_H/2} ${cpx} ${to.y + NODE_H/2} ${to.x} ${to.y + NODE_H/2}" fill="none" stroke="#e5e7eb" stroke-width="1.5"/>\n`;
  }
}

// ===== 底层：淡结局连线 =====
for (const link of endingLinks) {
  const from = pos[link.from];
  const to = endingPos[link.ending];
  const route = routes[link.ending];
  svg += `  <line x1="${from.x + NODE_W}" y1="${from.y + NODE_H/2}" x2="${to.x}" y2="${to.y + ENDING_H/2}" stroke="${route.color}20" stroke-width="1.5"/>\n`;
}

// ===== 底层：选择节点 =====
for (const node of tree) {
  const p = pos[node.id];
  svg += `  <rect x="${p.x}" y="${p.y}" width="${NODE_W}" height="${NODE_H}" rx="8" fill="#f9fafb" stroke="#e5e7eb" stroke-width="1.5"/>\n`;
  svg += `  <text x="${p.x + NODE_W/2}" y="${p.y + NODE_H/2 + 1}" text-anchor="middle" fill="#9ca3af" font-size="12" font-weight="bold">${node.q}</text>\n`;
}

// ===== 底层：结局节点（灰色） =====
for (const endingId of endingList) {
  const p = endingPos[endingId];
  svg += `  <rect x="${p.x}" y="${p.y}" width="${ENDING_W}" height="${ENDING_H}" rx="8" fill="#f9fafb" stroke="#e5e7eb" stroke-width="1.5"/>\n`;
  const route = routes[endingId];
  svg += `  <text x="${p.x + ENDING_W/2}" y="${p.y + ENDING_H/2 + 1}" text-anchor="middle" fill="#d1d5db" font-size="13" font-weight="bold">${route.character}${route.isNG ? "(二周目)" : ""}</text>\n`;
}

// ===== 高亮覆盖层：每条路线一组 =====
for (let r = 0; r < animRoutes.length; r++) {
  const endingId = animRoutes[r];
  const route = routes[endingId];
  const hl = getRouteHL(endingId);

  svg += `  <g class="hl-${r}">\n`;

  // 高亮树连线
  for (const node of tree) {
    const from = pos[node.id];
    for (let i = 0; i < node.next.length; i++) {
      const toId = node.next[i];
      const key = `${node.id}|${i}|${toId}`;
      if (!hl.edges.has(key)) continue;
      const to = pos[toId];
      const cpx = (from.x + NODE_W + to.x) / 2;
      svg += `    <path d="M${from.x + NODE_W} ${from.y + NODE_H/2} C${cpx} ${from.y + NODE_H/2} ${cpx} ${to.y + NODE_H/2} ${to.x} ${to.y + NODE_H/2}" fill="none" stroke="#10b981" stroke-width="2.5"/>\n`;
      svg += `    <text x="${cpx}" y="${(from.y + to.y)/2 + NODE_H/2 - 6}" text-anchor="middle" fill="#059669" font-size="10">${node.opts[i]}</text>\n`;
    }
  }

  // 高亮结局连线
  hl.endingEdges.forEach(i => {
    const link = endingLinks[i];
    const from = pos[link.from];
    const to = endingPos[link.ending];
    svg += `    <line x1="${from.x + NODE_W}" y1="${from.y + NODE_H/2}" x2="${to.x}" y2="${to.y + ENDING_H/2}" stroke="${route.color}" stroke-width="2.5"/>\n`;
    const fromNode = tree.find(n => n.id === link.from);
    const label = link.opt === -1 ? "（乱选）" : fromNode.opts[link.opt];
    svg += `    <text x="${(from.x + NODE_W + to.x)/2}" y="${(from.y + to.y)/2 + NODE_H/2 - 4}" text-anchor="middle" fill="${route.color}" font-size="10">${label}</text>\n`;
  });

  // 高亮节点
  for (const node of tree) {
    if (!hl.nodes.has(node.id)) continue;
    const p = pos[node.id];
    svg += `    <rect x="${p.x}" y="${p.y}" width="${NODE_W}" height="${NODE_H}" rx="8" fill="#ecfdf5" stroke="#10b981" stroke-width="2"/>\n`;
    svg += `    <text x="${p.x + NODE_W/2}" y="${p.y + NODE_H/2 + 1}" text-anchor="middle" fill="#065f46" font-size="12" font-weight="bold">${node.q}</text>\n`;
  }

  // 高亮结局节点
  const ep = endingPos[endingId];
  svg += `    <rect x="${ep.x}" y="${ep.y}" width="${ENDING_W}" height="${ENDING_H}" rx="8" fill="${route.color}" stroke="${route.color}" stroke-width="2"/>\n`;
  svg += `    <text x="${ep.x + ENDING_W/2}" y="${ep.y + ENDING_H/2 + 1}" text-anchor="middle" fill="#fff" font-size="13" font-weight="bold">${route.character}${route.isNG ? "(二周目)" : ""}</text>\n`;

  svg += `  </g>\n`;
}

svg += `</svg>`;

fs.writeFileSync("tree.svg", svg, "utf-8");
console.log(`已导出 tree.svg (${svgW}×${svgH})，含 ${animRoutes.length} 条路线循环动画`);
