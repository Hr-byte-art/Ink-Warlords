import { battleScene } from './battle';
import { dailyBuffScene } from './dailyBuff';
import { friendBattleScene } from './friendBattle';
import { homeScene } from './home';
import { leaderboardScene } from './leaderboard';
import { levelSelectScene } from './levelSelect';
import { matchmakingScene } from './matchmaking';
import { resultScene } from './result';
import { settingsScene } from './settings';

// 统一场景注册表：draw / handleTouch / 生命周期(init、dispose) 均由此表驱动
export const sceneMap = {
  home: homeScene,
  dailyBuff: dailyBuffScene,
  friendBattle: friendBattleScene,
  levelSelect: levelSelectScene,
  matchmaking: matchmakingScene,
  playing: battleScene,
  settings: settingsScene,
  leaderboard: leaderboardScene,
  win: resultScene,
  lose: resultScene,
};

export const getScene = (sceneName) => sceneMap[sceneName] || homeScene;
