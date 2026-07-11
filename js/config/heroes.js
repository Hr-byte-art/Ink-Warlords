export const heroes = [
  {
    id: 'zhaoyun',
    name: '赵云',
    chars: ['赵', '云'],
    unitType: '赵云',
    rarity: 'legendary',
    tags: ['hero', 'wuhu', 'protect-adou'],
  },
  {
    id: 'zhangfei',
    name: '张飞',
    chars: ['张', '飞'],
    unitType: '张飞',
    rarity: 'legendary',
    tags: ['hero', 'wuhu', 'taoyuan'],
  },
  {
    id: 'huangzhong',
    name: '黄忠',
    chars: ['黄', '忠'],
    unitType: '黄忠',
    rarity: 'legendary',
    tags: ['hero', 'wuhu'],
  },
  {
    id: 'machao',
    name: '马超',
    chars: ['马', '超'],
    unitType: '马超',
    rarity: 'legendary',
    tags: ['hero', 'wuhu'],
  },
  {
    id: 'liubei',
    name: '刘备',
    chars: ['刘', '备'],
    unitType: '刘备',
    rarity: 'legendary',
    tags: ['hero', 'taoyuan'],
  },
];

export const summonCharTypes = heroes.reduce((result, hero) => result.concat(hero.chars), []);

const containsChar = (chars, value) => chars.indexOf(value) >= 0;

const samePair = (left, right, chars) => containsChar(chars, left) && containsChar(chars, right) && left !== right;

export const getHeroByChars = (left, right) => heroes.find((hero) => samePair(left, right, hero.chars)) || null;

export const getSummonHintsForChar = (type) => heroes
  .filter((hero) => containsChar(hero.chars, type))
  .map((hero) => ({
    hero,
    pairChar: hero.chars.find((char) => char !== type),
  }));

export const isSummonCharType = (type) => summonCharTypes.includes(type);