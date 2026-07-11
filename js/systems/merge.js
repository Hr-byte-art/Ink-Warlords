import { canMerge as canMergeType, getMergeResult } from '../config/units';

export const canMergeUnits = (source, target) => (
  Boolean(source) &&
  Boolean(target) &&
  source.id !== target.id &&
  source.type === target.type &&
  canMergeType(source.type)
);

export const getMergedType = (unit) => (unit ? getMergeResult(unit.type) : null);