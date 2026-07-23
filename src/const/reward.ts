import { keyBy } from 'lodash'

export const REWARD_MAP: Record<Reward.Cate, { label: string; value: Reward.Cate; key: Reward.Cate; id: number }> = {
  prop: {
    label: '道具',
    value: 'prop',
    key: 'prop',
    id: 2
  },
  title: {
    label: '称号',
    value: 'title',
    key: 'title',
    id: 3
  },
  gift: {
    label: '礼物',
    value: 'gift',
    key: 'gift',
    id: -1
  },
  real_stuff: {
    label: '实物奖励',
    value: 'real_stuff',
    key: 'real_stuff',
    id: 4
  },
  collect_chip: {
    label: '活动碎片',
    value: 'collect_chip',
    key: 'collect_chip',
    id: 5
  },
  avatar_prop: {
    label: 'Avatar皮肤',
    value: 'avatar_prop',
    key: 'avatar_prop',
    id: 6
  },
  avatar_exp: {
    label: 'Avatar体验卡',
    value: 'avatar_exp',
    key: 'avatar_exp',
    id: 7
  },
  avatar_coupon: {
    label: 'Avatar优惠券',
    value: 'avatar_coupon',
    key: 'avatar_coupon',
    id: 9
  },
  none: {
    label: '无奖励',
    value: 'none',
    key: 'none',
    id: 10
  },
  charge_coupon: {
    label: '充值优惠次数',
    value: 'charge_coupon',
    key: 'charge_coupon',
    id: 11
  },
  vip_day: {
    label: '会员天数',
    value: 'vip_day',
    key: 'vip_day',
    id: 12
  },
  neverland_prop: {
    label: '梦幻岛物品',
    value: 'neverland_prop',
    key: 'neverland_prop',
    id: 13
  },
  trick: {
    label: '整蛊表情',
    value: 'trick',
    key: 'trick',
    id: 15
  }
}

export const REWARD_VALUE_TO_ID: any = {
  prop: 2,
  title: 3,
  gift: -1,
  real_stuff: 4,
  collect_chip: 5,
  avatar_prop: 6,
  avatar_exp: 7,
  avatar_coupon: 9,
  none: 10,
  charge_coupon: 11,
  vip_day: 12,
  neverland_prop: 13,
  trick: 15
}

export const REWARD_ID_MAP = keyBy(Object.values(REWARD_MAP), 'id')

export const REWARD_CATE_MAP: Record<Reward.Cate, Reward.Cate> = {
  gift: 'gift',
  prop: 'prop',
  title: 'title',
  real_stuff: 'real_stuff',
  collect_chip: 'collect_chip',
  avatar_prop: 'avatar_prop',
  avatar_exp: 'avatar_exp',
  avatar_coupon: 'avatar_coupon',
  none: 'none',
  charge_coupon: 'charge_coupon',
  vip_day: 'vip_day',
  neverland_prop: 'neverland_prop',
  trick: 'trick'
}

/** 道具的类型 */
export const PROP_TYPE = {
  /** 通用物品类型 */
  general_goods: 1,
  /** 戒指 */
  ring: 3,
  /** 主页特效 */
  home_effect: 4,
  /** 资源、货币类型 */
  coin: 5,
  /** 头像框 */
  avatar_frame: 6,
  /** 语音房公屏气泡 */
  voice_room_bubble: 10,
  /** 聊天气泡 */
  chat_bubble: 11,
  /** 语音房进场动效 */
  voice_room_entry_animation: 13,
  /** 家族宝箱 */
  family_treasure_chest: 14,
  /** 礼物卡 */
  gift_card: 17,
  /** 语音房背景 */
  voice_room_background: 19,
  /** 红包 */
  red_envelope: 22,
  /** 限时礼物卡 */
  time_card: 23,
  /** 名片背景 */
  card_background: 30,
  /** 红包皮肤 */
  red_envelope_skin: 50
}

export const REWARD_SUBTYPE_MAP = {
  prop: [
    {
      label: '礼物卡类型(限时)',
      value: 23,
      key: 23,
      unitType: 1
    },
    {
      label: '戒指类型',
      value: 3,
      key: 3,
      unitType: 1
    },
    {
      label: '头像框',
      value: 6,
      key: 6,
      unitType: 2
    },
    {
      label: '聊天气泡',
      value: 11,
      key: 11,
      unitType: 2
    },
    {
      label: '主页特效',
      value: 4,
      key: 4,
      unitType: 2
    },
    {
      label: '通用物品类型',
      value: 1,
      key: 1,
      unitType: 1
    },
    {
      label: '画板类型',
      value: 2,
      key: 2,
      unitType: 1
    },
    {
      label: '资源、货币类型',
      value: 5,
      key: 5,
      unitType: 1
    },

    {
      label: '语音房公屏气泡',
      value: 10,
      key: 10,
      unitType: 2
    },
    {
      label: '玩友圈装扮',
      value: 12,
      key: 12,
      unitType: 2
    },
    {
      label: '语音房进场动效',
      value: 13,
      key: 13,
      unitType: 2
    },
    {
      label: '语音房背景',
      value: 19,
      key: 19,
      unitType: 2
    },
    {
      label: '卧底麦克风',
      value: 21,
      key: 21,
      unitType: 1
    },
    {
      label: '红包',
      value: 22,
      key: 22,
      unitType: 1
    },
    {
      label: '家族宝箱',
      value: 14,
      key: 14,
      unitType: 1
    },
    {
      label: '家族头像框',
      value: 15,
      key: 15,
      unitType: 2
    },
    {
      label: '家族聊天气泡',
      value: 16,
      key: 16,
      unitType: 2
    },
    {
      label: '红包皮肤',
      value: 50,
      key: 50,
      unitType: 2
    },
    {
      label: '座驾',
      value: 51,
      key: 51,
      unitType: 2
    },
    {
      label: '语音房印记',
      value: 52,
      key: 52,
      unitType: 1
    },
    {
      label: '家族币兑换金币',
      value: 53,
      key: 53,
      unitType: 1
    },
    {
      label: '动态标签',
      value: 54,
      key: 54,
      unitType: 1
    },
    {
      label: '名片背景',
      value: 30,
      key: 30,
      unitType: 1
    },
    {
      label: '称号图片',
      value: 18,
      key: 18,
      unitType: 1
    },
    {
      label: '家族灯牌',
      value: 25,
      key: 25,
      unitType: 1
    },
    {
      label: '求婚模版',
      value: 7,
      key: 7,
      unitType: 1
    },
    {
      label: '请柬模版',
      value: 8,
      key: 8,
      unitType: 1
    },
    {
      label: '婚房背景',
      value: 9,
      key: 9,
      unitType: 2
    },
    {
      label: '全服弹幕动画',
      value: 20,
      key: 20,
      unitType: 1
    }
  ],
  avatar_prop: [
    {
      label: '套装',
      value: 1,
      key: 1,
      unitType: 4
    },
    {
      label: '上装',
      value: 2,
      key: 2,
      unitType: 4
    },
    {
      label: '下装',
      value: 3,
      key: 3,
      unitType: 4
    },
    {
      label: '鞋子',
      value: 4,
      key: 4,
      unitType: 4
    },
    {
      label: '美瞳',
      value: 5,
      key: 5,
      unitType: 4
    },
    {
      label: '彩妆',
      value: 6,
      key: 6,
      unitType: 4
    },
    {
      label: '眼镜',
      value: 7,
      key: 7,
      unitType: 4
    },
    {
      label: '耳环',
      value: 8,
      key: 8,
      unitType: 4
    },
    {
      label: '发型',
      value: 9,
      key: 9,
      unitType: 4
    },
    {
      label: '面部',
      value: 10,
      key: 10,
      unitType: 4
    },
    {
      label: '眉毛',
      value: 11,
      key: 11,
      unitType: 4
    },
    {
      label: '眼睛',
      value: 12,
      key: 12,
      unitType: 4
    },
    {
      label: '眼皮',
      value: 13,
      key: 13,
      unitType: 4
    },
    {
      label: '睫毛',
      value: 14,
      key: 14,
      unitType: 4
    },
    {
      label: '鼻子',
      value: 15,
      key: 15,
      unitType: 4
    },
    {
      label: '嘴巴',
      value: 16,
      key: 16,
      unitType: 4
    },
    {
      label: '胡子',
      value: 17,
      key: 17,
      unitType: 4
    },
    {
      label: '帽子',
      value: 18,
      key: 18,
      unitType: 4
    },
    {
      label: '头饰',
      value: 19,
      key: 19,
      unitType: 4
    },
    {
      label: '手持物',
      value: 20,
      key: 20,
      unitType: 4
    },
    {
      label: '背饰',
      value: 21,
      key: 21,
      unitType: 4
    },
    {
      label: '拖尾',
      value: 22,
      key: 22,
      unitType: 4
    },
    {
      label: '座椅',
      value: 23,
      key: 23,
      unitType: 4
    },
    {
      label: '美颜',
      value: 24,
      key: 24,
      unitType: 4
    }
  ],
  avatar_coupon: [
    {
      label: '代金券',
      value: 2,
      key: 2,
      unitType: 1
    },
    {
      label: '折扣券',
      value: 1,
      key: 1,
      unitType: 1
    },
    {
      label: '满减券',
      value: 3,
      key: 3,
      unitType: 1
    }
  ],
  neverland_prop: [
    {
      label: '梦幻岛礼物卡',
      key: 2,
      value: 2
    },
    {
      label: '个人动作',
      key: 3,
      value: 3
    },
    {
      label: '梦幻岛道具',
      key: 4,
      value: 4
    }
  ]
}

/** 根据奖励分类获取中文标签 */
export const getRewardCateLabel = (cate: Reward.Cate) => {
  return REWARD_MAP[cate]?.label || cate
}

/** 判断分类是否在奖励映射中 */
export const hasRewardCate = (cate: string): cate is Reward.Cate => {
  return cate in REWARD_MAP
}
