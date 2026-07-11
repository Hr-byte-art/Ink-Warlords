export const addFloatText = (state, point, text, tone = 'damage') => {
  state.effects.push({
    id: `float_${state.frame}_${state.effects.length}`,
    type: 'floatText',
    point,
    text,
    tone,
    life: 680,
    maxLife: 680,
  });
};

export const addBaoziFly = (state, from, amount) => {
  state.effects.push({
    id: `baozi_${state.frame}_${state.effects.length}`,
    type: 'baoziFly',
    from,
    amount,
    life: 620,
    maxLife: 620,
  });
};

export const addAdouHit = (state, point, damage) => {
  state.effects.push({
    id: `adou_${state.frame}_${state.effects.length}`,
    type: 'adouHit',
    point,
    text: `-${damage}`,
    life: 760,
    maxLife: 760,
  });
};

export const addHeroSummon = (state, cellKey, heroName) => {
  state.effects.push({
    id: `summon_${state.frame}_${state.effects.length}`,
    type: 'heroSummon',
    cellKey,
    text: heroName,
    life: 980,
    maxLife: 980,
  });
};

export const addItemBurst = (state, point, text, color) => {
  state.effects.push({
    id: `item_${state.frame}_${state.effects.length}`,
    type: 'itemBurst',
    point,
    text,
    color,
    life: 720,
    maxLife: 720,
  });
};