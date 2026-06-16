// 选项判断算法 v3
// 严格按照README规则：每条角色路线是固定的选项序列

// 6条角色路线定义
const ROUTES = {
  "ending-nagi": {
    character: "阳见惠凪",
    label: "惠凪线结局",
    isNG: false,
    choices: [
      "阳见同学",       // 1-5: 告诉谁？
      "自己寻找",       // 2-5: 喜欢什么？
      "自己坚持到最后", // 3-3: 没问题吗？
      "冰咖啡",         // 5-3: 在意？
      "听取本人意见",   // 5-3: 关于月望？→ Save1
      "惠凪",           // 5-4: 浴衣？
    ],
  },
  "ending-mochi": {
    character: "岛越月望",
    label: "月望线结局",
    isNG: false,
    choices: [
      "阳见同学",       // 1-5
      "自己寻找",       // 2-5
      "自己坚持到最后", // 3-3
      "冰咖啡",         // 5-3
      "听取本人意见",   // 5-3 → Save1
      "月望",           // 5-4: 浴衣？（从Save1分叉）
    ],
  },
  "ending-anju": {
    character: "隐杏珠",
    label: "隐杏珠线结局",
    isNG: false,
    choices: [
      "莉莉子同学",     // 1-5
      "询问本人",       // 2-5
      "寻求帮助",       // 3-3
      "冰茶",           // 5-3: 在意？
      "继续思考下去",   // 5-3: 关于月望？→ Save2
      "之后再联系",     // 5-3: 联络？→ Save3
      "隐杏珠",         // 5-4: 浴衣？
    ],
  },
  "ending-ririko": {
    character: "二见原莉莉子",
    label: "莉莉子线结局",
    isNG: false,
    choices: [
      "莉莉子同学",     // 1-5
      "询问本人",       // 2-5
      "寻求帮助",       // 3-3
      "冰茶",           // 5-3
      "继续思考下去",   // 5-3 → Save2
      "之后再联系",     // 5-3 → Save3
      "莉莉子",         // 5-4: 浴衣？（从Save3分叉）
    ],
  },
  "ending-miku": {
    character: "砾川美玖",
    label: "美玖线结局",
    isNG: true, // 二周目解锁
    // 从Save2开始，前面的选择同隐杏珠线到Save2
    choices: [
      "莉莉子同学",     // 1-5
      "询问本人",       // 2-5
      "寻求帮助",       // 3-3
      "冰茶",           // 5-3
      "继续思考下去",   // 5-3 → Save2
      "现在就联系",     // 5-3: 联络？（从Save2分叉）
      "惠凪/月望",      // 5-4: 浴衣？
    ],
  },
  "ending-nanaka": {
    character: "茶园那优花",
    label: "那优花线结局",
    isNG: true, // 二周目解锁
    // 从Save3开始，前面的选择同隐杏珠线到Save3
    choices: [
      "莉莉子同学",     // 1-5
      "询问本人",       // 2-5
      "寻求帮助",       // 3-3
      "冰茶",           // 5-3
      "继续思考下去",   // 5-3 → Save2
      "之后再联系",     // 5-3 → Save3
      "惠凪/月望",      // 5-4: 浴衣？（从Save3分叉）
    ],
  },
};

// 所有可能的选项标签（用于检测乱选）
const ALL_VALID_LABELS = new Set(
  Object.values(ROUTES).flatMap((r) => r.choices)
);

/**
 * 根据玩家的选择序列判断最终结局
 * 按顺序匹配每条角色路线，找到完全匹配的路线即为结果
 * @param {string[]} choices - 玩家选择的选项标签数组，按顺序排列
 * @returns {{ ending: string, character: string, label: string, matchedRoute: string[] } | null}
 */
function getResult(choices) {
  if (!choices || choices.length === 0) return null;

  // 尝试匹配每条角色路线
  for (const [endingId, route] of Object.entries(ROUTES)) {
    if (matchRoute(choices, route.choices)) {
      return {
        ending: endingId,
        character: route.character,
        label: route.label,
        matchedRoute: route.choices,
      };
    }
  }

  // 没有匹配任何角色路线 → Normal End
  return {
    ending: "ending-normal",
    character: "Normal End",
    label: "Normal End（乱选选项触发）",
    matchedRoute: null,
  };
}

/**
 * 检查玩家选择是否匹配某条路线
 * 路线的选择必须在玩家选择序列中按顺序出现
 * @param {string[]} playerChoices - 玩家的选择
 * @param {string[]} routeChoices - 路线的固定选择
 * @returns {boolean}
 */
function matchRoute(playerChoices, routeChoices) {
  let routeIdx = 0;
  for (let i = 0; i < playerChoices.length && routeIdx < routeChoices.length; i++) {
    if (playerChoices[i] === routeChoices[routeIdx]) {
      routeIdx++;
    }
  }
  return routeIdx === routeChoices.length;
}

/**
 * 穷举所有有效路径
 * 每条角色路线只有1条路径（固定选项序列）
 * @returns {{ routes: Object, count: number, endingCount: number }}
 */
function enumerateAllPaths() {
  const routes = {};
  for (const [endingId, route] of Object.entries(ROUTES)) {
    routes[endingId] = {
      character: route.character,
      label: route.label,
      isNG: route.isNG,
      choices: route.choices,
    };
  }

  return {
    routes,
    count: Object.keys(routes).length,
    endingCount: Object.keys(routes).length,
  };
}

/**
 * 逆推：根据结局ID获取该路线的选项序列
 * @param {string} endingId
 * @returns {{ character: string, choices: string[] } | null}
 */
function getPathsForEnding(endingId) {
  const route = ROUTES[endingId];
  if (!route) return null;
  return {
    character: route.character,
    choices: route.choices,
  };
}

/**
 * 获取结局数据
 * @param {string} endingId
 * @returns {{ character: string, label: string }}
 */
function getEndingData(endingId) {
  const route = ROUTES[endingId];
  if (route) {
    return { character: route.character, label: route.label };
  }
  if (endingId === "ending-normal") {
    return { character: "Normal End", label: "Normal End（乱选选项触发）" };
  }
  return { character: "未知", label: "未知结局" };
}

// 导出
if (typeof module !== "undefined") {
  module.exports = { getResult, enumerateAllPaths, getPathsForEnding, getEndingData, ROUTES };
}
