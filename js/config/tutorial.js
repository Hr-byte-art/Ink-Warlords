export const tutorialSteps = [
  {
    id: 'first_recruit',
    text: '先点击征兵，花 25 包子获得 5 个候选。',
    focus: 'recruitButton',
  },
  {
    id: 'first_place',
    text: '按住候选文字，拖到绿色可部署格。',
    focus: 'bench',
  },
  {
    id: 'first_merge',
    text: '出现两个相同文字时，拖到一起可以合成升级。',
    focus: 'bench',
  },
  {
    id: 'first_summon_char',
    text: '赵、云这类武将单字不会攻击，但相邻组名可以召唤名将。',
    focus: 'bench',
  },
  {
    id: 'first_summon',
    text: '把对应武将单字相邻放置，例如赵 + 云，可以召唤赵云。',
    focus: 'board',
  },
  {
    id: 'first_shovel',
    text: '铲子可以拖到灰色封地，开出新的部署格。',
    focus: 'bench',
  },
];

export const getTutorialStep = (stepId) => tutorialSteps.find((step) => step.id === stepId) || null;