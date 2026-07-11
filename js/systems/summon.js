import { cellKey, parseCellKey } from '../config/board';
import { getHeroByChars, isSummonCharType } from '../config/heroes';
import { getUnitStat } from '../config/units';

const adjacentOffsets = [
  { row: -1, col: 0 },
  { row: 1, col: 0 },
  { row: 0, col: -1 },
  { row: 0, col: 1 },
];

const getBoardUnit = (state, key) => {
  const cell = state.board.cells[key];
  return cell ? state.units[cell.unitId] : null;
};

const isSummonCharUnit = (unit) => {
  if (!unit) return false;

  const stat = getUnitStat(unit.type);
  return stat && stat.combat === false && isSummonCharType(unit.type);
};

const getAdjacentCellKeys = (state, key) => {
  const { row, col } = parseCellKey(key);

  return adjacentOffsets
    .map((offset) => ({ row: row + offset.row, col: col + offset.col }))
    .filter((point) => point.row >= 0 && point.row < state.board.rows && point.col >= 0 && point.col < state.board.cols)
    .map((point) => cellKey(point.row, point.col));
};

export const resolveSummonPlan = (state, changedCellKey) => {
  const source = getBoardUnit(state, changedCellKey);
  if (!isSummonCharUnit(source)) return null;

  const targetKey = getAdjacentCellKeys(state, changedCellKey).find((key) => {
    const target = getBoardUnit(state, key);
    if (!isSummonCharUnit(target)) return false;

    return Boolean(getHeroByChars(source.type, target.type));
  });

  if (!targetKey) return null;

  const target = getBoardUnit(state, targetKey);
  const hero = getHeroByChars(source.type, target.type);

  return {
    hero,
    primaryCellKey: changedCellKey,
    secondaryCellKey: targetKey,
    sourceUnitId: source.id,
    targetUnitId: target.id,
  };
};