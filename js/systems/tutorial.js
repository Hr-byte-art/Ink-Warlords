import { getHeroByChars, isSummonCharType } from '../config/heroes';
import { getTutorialStep } from '../config/tutorial';
import { canMerge } from '../config/units';

const isStepCompleted = (state, stepId) => (
  state.progress.tutorialCompleted || []
).includes(stepId);

const hasBenchUnit = (state) => state.bench.some((id) => state.units[id]);

const hasBenchShovel = (state) => state.bench.some((id) => state.tools[id] && state.tools[id].kind === 'shovel');

const hasBenchSummonChar = (state) => state.bench.some((id) => state.units[id] && isSummonCharType(state.units[id].type));

const getBoardSummonChars = (state) => Object.values(state.board.cells)
  .map((cell) => state.units[cell.unitId])
  .filter((unit) => unit && isSummonCharType(unit.type));

const hasSummonPairCandidate = (state) => {
  const boardChars = getBoardSummonChars(state);
  const benchChars = state.bench
    .map((id) => state.units[id])
    .filter((unit) => unit && isSummonCharType(unit.type));

  return boardChars.some((boardUnit) => benchChars.some((benchUnit) => getHeroByChars(boardUnit.type, benchUnit.type)));
};

const hasMergeCandidate = (state) => {
  const counts = {};

  Object.values(state.units).forEach((unit) => {
    if (!canMerge(unit.type)) return;
    counts[unit.type] = (counts[unit.type] || 0) + 1;
  });

  return Object.values(counts).some((count) => count >= 2);
};

const getActiveStepId = (state) => {
  if (state.scene !== 'playing' || state.phase !== 'playing') return null;
  if (state.currentLevelId !== 'level_1') return null;

  if (!isStepCompleted(state, 'first_recruit')) return 'first_recruit';
  if (!isStepCompleted(state, 'first_place') && hasBenchUnit(state)) return 'first_place';
  if (!isStepCompleted(state, 'first_summon_char') && hasBenchSummonChar(state)) return 'first_summon_char';
  if (!isStepCompleted(state, 'first_summon') && hasSummonPairCandidate(state)) return 'first_summon';
  if (!isStepCompleted(state, 'first_merge') && hasMergeCandidate(state)) return 'first_merge';
  if (!isStepCompleted(state, 'first_shovel') && hasBenchShovel(state)) return 'first_shovel';

  return null;
};

export const tickTutorial = (state) => {
  const stepId = getActiveStepId(state);
  state.tutorial.active = stepId ? getTutorialStep(stepId) : null;
};