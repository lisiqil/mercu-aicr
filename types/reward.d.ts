// 奖励资源标准化 https://wepie.feishu.cn/wiki/CQiWwBQdPiciXckDXxwcoZfvnOd

declare namespace Reward {
  type Cate =
    | 'prop'
    | 'gift'
    | 'title'
    | 'collect_chip'
    | 'avatar_prop'
    | 'avatar_exp'
    | 'avatar_coupon'
    | 'charge_coupon'
    | 'vip_day'
    | 'real_stuff'
    | 'none'
    | 'neverland_prop'
    | 'trick'

  interface MetaBase {
    id: number
    cate: Cate
    type: number // 如 cate 为 prop 下的 3，为戒指
    sub_type: number // 目前仅 avatar_prop 有
    type_name: string // 类型名称
    name: string
    cn_name: string
    // 描述
    desc: string
    // 静态图
    img: string
    // 动效
    animation: string
    // 1=>×N 2=>N天 4=>永久
    unit_type: 1 | 2 | 4
    extra: unknown
  }

  interface AvatarMeta extends MetaBase {
    cate: 'avatar_prop' | 'avatar_exp'
    name_female: string
    cn_name_female: string
    img_female: string
    animation_female: string
    extra: Record<string, string | number>
  }

  interface CollectChipMeta extends MetaBase {
    cate: 'collect_chip'
    extra: { act_id: number; act_desc: string }
  }

  interface NeverlandPropMeta extends MetaBase {
    cate: 'neverland_prop'
    extra: { is_consumable: boolean }
  }

  interface GiftMeta extends MetaBase {
    cate: 'gift'
    price: number
  }

  type Meta<C extends Reward.Cate = any> = C extends CollectChipMeta['cate']
    ? CollectChipMeta
    : C extends AvatarMeta['cate']
      ? AvatarMeta
      : C extends NeverlandPropMeta['cate']
        ? NeverlandPropMeta
        : C extends GiftMeta['cate']
          ? GiftMeta
          : MetaBase

  // collect_chip 的 BizId 为 string，其余为 number
  type BizId = number | string

  // 礼物扩展的盒类奖励配置
  interface GiftBoxMeta extends Pick<MetaBase, 'id' | 'name' | 'cn_name' | 'img'> {
    // 开启状态（礼物的字段）
    open: boolean
    box_type: 'gift_box' | 'blind_box'
    // 礼盒、盲盒配置的 JSON 字符串
    box_config: string
  }
}
