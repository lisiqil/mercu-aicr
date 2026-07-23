import { create } from 'zustand'
import { produce } from 'immer'
import { useEnvStore } from './env'
import { REWARD_CATE_MAP } from '@/const/reward'

type RewardMapBase<T = Record<Reward.BizId, Reward.Meta>> = Omit<Record<Reward.Cate, T>, 'vip_day' | 'charge_coupon' | 'none'>

interface RewardStore {
  rewardMetaMap: Partial<Record<Reward.Cate, Record<string | number, Reward.Meta>>>
  getRewardMeta: <C extends Reward.Cate>(params: { id: number; cate: C; actId?: number }, forceFetch?: boolean) => Promise<Reward.Meta<C> | undefined>
  clearRewardMetaMap: () => void
}

const DEFAULT_VALUE = {
  prop: [],
  title: [],
  avatar_prop: [],
  avatar_exp: [],
  avatar_coupon: [],
  gift: [],
  collect_chip: [],
  real_stuff: [],
  neverland_prop: [],
  trick: []
}
class FetchRewardMetaHelper {
  private _value: RewardMapBase<Reward.BizId[]> = JSON.parse(JSON.stringify(DEFAULT_VALUE))
  private _apiRet: any | null = null
  private get _apiParams() {
    return Object.entries(this._value).reduce(
      (acc, [k, v]) => {
        if (v.length > 0) acc[k] = v.join(',')
        return acc
      },
      {} as Record<string, string>
    )
  }

  private set({ cate, id, act_id }: { cate: keyof RewardMapBase; id: Reward.Meta['id']; act_id?: number }) {
    const newId = id && act_id && cate === REWARD_CATE_MAP.collect_chip ? `${act_id}_${id}` : id
    const cateArr = this._value[cate]
    if (newId && cateArr && !cateArr.find((i) => i === newId)) cateArr.push(newId)
  }
  private clear() {
    this._value = JSON.parse(JSON.stringify(DEFAULT_VALUE))
    this._apiRet = null
  }
}

const fetchRewardMetaHelper = new FetchRewardMetaHelper()

export const useRewardStore = create<RewardStore>((set, get) => {
  const pickRewardMeta = <C extends Reward.Cate>(params: { id: number; cate: C; actId?: number }) => {
    const { id, cate, actId } = params
    let reward: Reward.Meta<C> | undefined
    if (cate === REWARD_CATE_MAP.collect_chip) {
      reward = get().rewardMetaMap[cate]?.[`${actId}_${id}`] as Reward.Meta<C>
    } else {
      reward = get().rewardMetaMap[cate]?.[id] as Reward.Meta<C>
    }
    return reward
  }

  return {
    rewardMetaMap: {},
    clearRewardMetaMap: () => {
      set({ rewardMetaMap: {} })
    },
    getRewardMeta: async (params, forceFetch = false) => {
      const { id, cate, actId } = params
      let reward = pickRewardMeta(params)
      if (!reward || forceFetch) {

        set({ rewardMetaMap: {} })
        reward = pickRewardMeta(params)
      }
      return reward
    }
  }
})
