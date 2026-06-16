// 游戏选项数据 v3
// 严格按照README规则：每条角色路线是固定的选项序列

const gameData = {
  // 6条角色路线（每条是固定的选项序列）
  routes: {
    "ending-nagi": {
      character: "阳见惠凪",
      label: "惠凪线结局",
      isNG: false,
      unlockCondition: "初始可进入",
      choices: [
        { chapter: "1-5", question: "告诉谁？", answer: "阳见同学" },
        { chapter: "2-5", question: "喜欢什么？", answer: "自己寻找" },
        { chapter: "3-3", question: "没问题吗？", answer: "自己坚持到最后" },
        { chapter: "5-3", question: "在意？", answer: "冰咖啡" },
        { chapter: "5-3", question: "关于月望？", answer: "听取本人意见", savePoint: "Save1" },
        { chapter: "5-4", question: "浴衣？", answer: "惠凪" },
      ],
    },
    "ending-mochi": {
      character: "岛越月望",
      label: "月望线结局",
      isNG: false,
      unlockCondition: "初始可进入（从Save1分叉）",
      choices: [
        { chapter: "1-5", question: "告诉谁？", answer: "阳见同学" },
        { chapter: "2-5", question: "喜欢什么？", answer: "自己寻找" },
        { chapter: "3-3", question: "没问题吗？", answer: "自己坚持到最后" },
        { chapter: "5-3", question: "在意？", answer: "冰咖啡" },
        { chapter: "5-3", question: "关于月望？", answer: "听取本人意见", savePoint: "Save1" },
        { chapter: "5-4", question: "浴衣？", answer: "月望" },
      ],
    },
    "ending-anju": {
      character: "隐杏珠",
      label: "隐杏珠线结局",
      isNG: false,
      unlockCondition: "初始可进入",
      choices: [
        { chapter: "1-5", question: "告诉谁？", answer: "莉莉子同学" },
        { chapter: "2-5", question: "喜欢什么？", answer: "询问本人" },
        { chapter: "3-3", question: "没问题吗？", answer: "寻求帮助" },
        { chapter: "5-3", question: "在意？", answer: "冰茶" },
        { chapter: "5-3", question: "关于月望？", answer: "继续思考下去", savePoint: "Save2" },
        { chapter: "5-3", question: "联络？", answer: "之后再联系", savePoint: "Save3" },
        { chapter: "5-4", question: "浴衣？", answer: "隐杏珠" },
      ],
    },
    "ending-ririko": {
      character: "二见原莉莉子",
      label: "莉莉子线结局",
      isNG: false,
      unlockCondition: "初始可进入（从Save3分叉）",
      choices: [
        { chapter: "1-5", question: "告诉谁？", answer: "莉莉子同学" },
        { chapter: "2-5", question: "喜欢什么？", answer: "询问本人" },
        { chapter: "3-3", question: "没问题吗？", answer: "寻求帮助" },
        { chapter: "5-3", question: "在意？", answer: "冰茶" },
        { chapter: "5-3", question: "关于月望？", answer: "继续思考下去", savePoint: "Save2" },
        { chapter: "5-3", question: "联络？", answer: "之后再联系", savePoint: "Save3" },
        { chapter: "5-4", question: "浴衣？", answer: "莉莉子" },
      ],
    },
    "ending-miku": {
      character: "砾川美玖",
      label: "美玖线结局",
      isNG: true,
      unlockCondition: "需通关前四条线路中的任意一条（从Save2分叉）",
      choices: [
        { chapter: "1-5", question: "告诉谁？", answer: "莉莉子同学" },
        { chapter: "2-5", question: "喜欢什么？", answer: "询问本人" },
        { chapter: "3-3", question: "没问题吗？", answer: "寻求帮助" },
        { chapter: "5-3", question: "在意？", answer: "冰茶" },
        { chapter: "5-3", question: "关于月望？", answer: "继续思考下去", savePoint: "Save2" },
        { chapter: "5-3", question: "联络？", answer: "现在就联系" },
        { chapter: "5-4", question: "浴衣？", answer: "惠凪/月望" },
      ],
    },
    "ending-nanaka": {
      character: "茶园那优花",
      label: "那优花线结局",
      isNG: true,
      unlockCondition: "需通关前四条线路中的任意一条（从Save3分叉）",
      choices: [
        { chapter: "1-5", question: "告诉谁？", answer: "莉莉子同学" },
        { chapter: "2-5", question: "喜欢什么？", answer: "询问本人" },
        { chapter: "3-3", question: "没问题吗？", answer: "寻求帮助" },
        { chapter: "5-3", question: "在意？", answer: "冰茶" },
        { chapter: "5-3", question: "关于月望？", answer: "继续思考下去", savePoint: "Save2" },
        { chapter: "5-3", question: "联络？", answer: "之后再联系", savePoint: "Save3" },
        { chapter: "5-4", question: "浴衣？", answer: "惠凪/月望" },
      ],
    },
  },

  // 存档点定义
  savePoints: {
    Save1: { chapter: "5-3", question: "关于月望？", options: ["听取本人意见", "继续思考下去"] },
    Save2: { chapter: "5-3", question: "联络？", options: ["现在就联系", "之后再联系"] },
    Save3: { chapter: "5-4", question: "浴衣？", options: ["隐杏珠", "莉莉子", "惠凪/月望"] },
  },

  // 分析结果
  analysis: {
    N1: 6,  // 角色路线数
    N2: 6,  // 穷举路径数（每条路线1条固定路径）
    explanation: "N1 = N2 = 6。每条角色路线是固定的选项序列，不存在自由组合。6条路线 = 6条路径。",
    endings: {
      oneWeek: 4,    // 一周目角色
      twoWeek: 2,    // 二周目角色
      normalEnd: 1,  // Normal End
      graduation: 1, // 毕业结局（流程图中观看）
      total: 8,      // 总结局数
    },
  },
};

if (typeof module !== "undefined") {
  module.exports = gameData;
}
