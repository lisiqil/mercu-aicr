import { useEnvStore } from "@/store/env";
import { cloneDeep } from "lodash";
import charge_coupon from "./charge_coupon";

export const PLAY_FORM_CONFIG: Record<
  string,
  {
    value: string;
    label: string;
    schema?: MercuryForm.UISchema.Schema;
    defaultData: string;
  }
> = {
  charge_coupon: {
    value: "charge_coupon",
    label: "充值优惠次数",
    schema: cloneDeep(charge_coupon),
    defaultData: "{}",
  },
};

if (useEnvStore.getState().isHW) {
  delete PLAY_FORM_CONFIG.mining;
  delete PLAY_FORM_CONFIG.prop_rain;
  delete PLAY_FORM_CONFIG.send_gift_hooker_v2;
}

export const MOCK_DATA = {
  // lottery: lottery_data,
  // exchange_store: exchange_store_data
  // collect_chip: collect_chip.defaultValue,
  // extra_gifts: extra_gifts_data,
  // mining: mining.defaultValue
  // rank: rank.defaultValue
  // collect_gifts: collect_gifts.defaultValue
  // tasks: tasks.defaultFormData({}),
  // chip_notify: chip_notify.defaultFormData({}),
  // prop_rain: prop_rain_data
  // simple_vote: simple_vote_data
  // special_info: { test: 111 }
};
