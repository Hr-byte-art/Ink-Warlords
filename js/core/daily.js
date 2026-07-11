import { dailyBuffs, dailyOptionCount, getDailyBuff } from '../config/dailyBuffs';

const pad2 = (value) => {
  const text = `${value}`;
  return text.length < 2 ? `0${text}` : text;
};

export const getTodayKey = (date = new Date()) => {
  const year = date.getFullYear();
  const month = pad2(date.getMonth() + 1);
  const day = pad2(date.getDate());

  return `${year}-${month}-${day}`;
};

const hashText = (text) => {
  let hash = 17;

  for (let index = 0; index < text.length; index += 1) {
    hash = (hash * 31 + text.charCodeAt(index)) % 9973;
  }

  return hash;
};

export const getDailyOptions = (dateKey = getTodayKey()) => {
  const start = hashText(dateKey) % dailyBuffs.length;
  const options = [];

  for (let index = 0; index < dailyOptionCount; index += 1) {
    options.push(dailyBuffs[(start + index) % dailyBuffs.length]);
  }

  return options;
};

export const getSelectedDailyBuffId = (progress, dateKey = getTodayKey()) => {
  const daily = progress.daily || {};
  return daily.dateKey === dateKey ? daily.selectedBuffId : null;
};

export const getSelectedDailyBuff = (progress, dateKey = getTodayKey()) => {
  const buffId = getSelectedDailyBuffId(progress, dateKey);
  return buffId ? getDailyBuff(buffId) : null;
};

export const hasSelectedDailyBuff = (progress, dateKey = getTodayKey()) => Boolean(getSelectedDailyBuff(progress, dateKey));