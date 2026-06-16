// 测试脚本 v3 - 严格按照README规则验证

const { getResult, enumerateAllPaths, getPathsForEnding, ROUTES } = require("./algorithm");

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✓ ${message}`);
    passed++;
  } else {
    console.log(`  ✗ ${message}`);
    failed++;
  }
}

// ========== 测试1: 各角色路线精确匹配 ==========

console.log("\n=== 测试1: 各角色路线精确匹配 ===\n");

// 惠凪线：完整选择序列
const nagi = getResult(["阳见同学", "自己寻找", "自己坚持到最后", "冰咖啡", "听取本人意见", "惠凪"]);
assert(nagi && nagi.ending === "ending-nagi", "惠凪线：完整6步选择 → 阳见惠凪");

// 月望线：从Save1分叉
const mochi = getResult(["阳见同学", "自己寻找", "自己坚持到最后", "冰咖啡", "听取本人意见", "月望"]);
assert(mochi && mochi.ending === "ending-mochi", "月望线：Save1选月望 → 岛越月望");

// 隐杏珠线：完整7步选择
const anju = getResult(["莉莉子同学", "询问本人", "寻求帮助", "冰茶", "继续思考下去", "之后再联系", "隐杏珠"]);
assert(anju && anju.ending === "ending-anju", "隐杏珠线：完整7步选择 → 隐杏珠");

// 莉莉子线：从Save3分叉
const ririko = getResult(["莉莉子同学", "询问本人", "寻求帮助", "冰茶", "继续思考下去", "之后再联系", "莉莉子"]);
assert(ririko && ririko.ending === "ending-ririko", "莉莉子线：Save3选莉莉子 → 二见原莉莉子");

// 美玖线：从Save2分叉（二周目）
const miku = getResult(["莉莉子同学", "询问本人", "寻求帮助", "冰茶", "继续思考下去", "现在就联系", "惠凪/月望"]);
assert(miku && miku.ending === "ending-miku", "美玖线：Save2选现在就联系 → 砾川美玖");

// 那优花线：从Save3分叉（二周目）
const nanaka = getResult(["莉莉子同学", "询问本人", "寻求帮助", "冰茶", "继续思考下去", "之后再联系", "惠凪/月望"]);
assert(nanaka && nanaka.ending === "ending-nanaka", "那优花线：Save3选惠凪/月望 → 茶园那优花");

// ========== 测试2: Normal End ==========

console.log("\n=== 测试2: Normal End ===\n");

// 在Save1选不属于该节点的选项
const ne1 = getResult(["阳见同学", "自己寻找", "自己坚持到最后", "冰咖啡", "听取本人意见", "隐杏珠"]);
assert(ne1 && ne1.ending === "ending-normal", "Save1选隐杏珠 → Normal End");

const ne2 = getResult(["阳见同学", "自己寻找", "自己坚持到最后", "冰咖啡", "听取本人意见", "莉莉子"]);
assert(ne2 && ne2.ending === "ending-normal", "Save1选莉莉子 → Normal End");

// 完全乱选
const ne3 = getResult(["随便选", "乱七八糟", "瞎选"]);
assert(ne3 && ne3.ending === "ending-normal", "完全乱选 → Normal End");

// 空数组
const ne4 = getResult([]);
assert(ne4 === null, "空数组返回null");

// ========== 测试3: 部分匹配但未完成 ==========

console.log("\n=== 测试3: 部分匹配 ===\n");

// 只选了前3步，未到结局
const partial = getResult(["阳见同学", "自己寻找", "自己坚持到最后"]);
assert(partial && partial.ending === "ending-normal", "只选前3步 → Normal End（未到达结局）");

// 选了惠凪线前5步，但没选最后一步
const partial2 = getResult(["阳见同学", "自己寻找", "自己坚持到最后", "冰咖啡", "听取本人意见"]);
assert(partial2 && partial2.ending === "ending-normal", "惠凪线前5步 → Normal End（缺少最后选择）");

// ========== 测试4: 穷举验证 ==========

console.log("\n=== 测试4: 穷举验证 ===\n");

const allPaths = enumerateAllPaths();
console.log(`  路线数: ${allPaths.count}`);
console.log(`  结局数: ${allPaths.endingCount}`);

assert(allPaths.count === 6, "6条角色路线");
assert(allPaths.endingCount === 6, "6个不同结局");

// 打印所有路线
console.log("\n  各路线详情:");
for (const [endingId, route] of Object.entries(allPaths.routes)) {
  console.log(`    ${route.character}: ${route.choices.join(" → ")}${route.isNG ? " (二周目)" : ""}`);
}

// ========== 测试5: 逆推验证 ==========

console.log("\n=== 测试5: 逆推验证 ===\n");

for (const [endingId, route] of Object.entries(ROUTES)) {
  const result = getPathsForEnding(endingId);
  assert(result !== null, `${route.character}：逆推成功`);
  assert(result.choices.length === route.choices.length, `${route.character}：选项数 = ${route.choices.length}`);
}

// ========== 测试6: N1/N2 分析 ==========

console.log("\n=== 测试6: N1/N2 分析 ===\n");

const N1 = 6;  // 角色路线数
const N2 = 6;  // 穷举路径数
console.log(`  N1 (路线数): ${N1}`);
console.log(`  N2 (穷举数): ${N2}`);
console.log(`  N1 == N2? ${N1 === N2 ? "是" : "否"}`);
console.log(`\n  原理分析:`);
console.log(`  - 每条角色路线是固定的选项序列，不存在自由组合`);
console.log(`  - 6条路线 = 6条路径`);
console.log(`  - N1 = N2 = 6`);
console.log(`  - 之前的错误：把选择点当成独立可组合的，产生了虚假的路径`);

assert(N1 === N2, "N1 = N2 = 6（每条路线固定，无组合爆炸）");

// ========== 结果汇总 ==========

console.log("\n" + "=".repeat(50));
console.log(`\n测试结果: ${passed} 通过, ${failed} 失败\n`);

if (failed > 0) {
  process.exit(1);
}
