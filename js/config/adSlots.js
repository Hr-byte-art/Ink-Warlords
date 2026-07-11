export const adSlots = {
  settlementDouble: {
    id: 'settlementDouble',
    label: '结算奖励翻倍',
    adUnitId: '',
    enabled: false,
  },
  emergencyItem: {
    id: 'emergencyItem',
    label: '危急救场道具',
    adUnitId: '',
    enabled: false,
  },
  shovelSupply: {
    id: 'shovelSupply',
    label: '铲子补给',
    adUnitId: '',
    enabled: false,
  },
};

export const getAdSlot = (slotId) => adSlots[slotId] || null;