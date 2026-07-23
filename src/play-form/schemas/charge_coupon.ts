import { existOnlyInWePlay } from "./utils";

const defaultFormData = {};

const schema: MercuryForm.UISchema.Schema = {
  version: "0.1.0",
  label: "充值优惠次数",
  key: "charge_coupon",
  type: "object",
  defaultFormData: () => defaultFormData,
  sections: [
    {
      label: "全局配置",
      layout: [
        {
          type: "group",
          items: [
            {
              label: "获得额外机会需消耗金币数",
              path: "coin_cost",
              tip: "用户达到基础道具数量限制上限后，需要额外消耗多少金币来获得额外的储值赠送礼物卡机会",
              controller: "input-number",
              defaultValue: 550000,
              rules: [{ preset: "required" }],
            },
            {
              label: "额外赠送优惠次数",
              path: "extra_times",
              controller: "input-number",
              defaultValue: 20,
              rules: [{ preset: "required" }],
            },
            {
              label: "循环轮次限制",
              path: "is_circular",
              controller: "switch",
            },
            {
              label: "循环次数限制",
              path: "charge_limit",
              controller: "input-number",
              uiProps: {
                placeholder: "填0则不限制",
              },
              rules: [{ preset: "required" }],
              related: {
                visible: [
                  {
                    target: "$.current.is_circular",
                    expression: "$.controller.value",
                  },
                ],
              },
            },
          ],
        },
      ],
    },
    {
      label: "法官消息",
      layout: [
        {
          label: "获得额外机会（after_complete）",
          type: "group",
          tip: "当用户基础充值优惠次数用完且金币消耗达到配置的额外消耗金币数后，发送法官消息提醒用户",
          items: [
            {
              label: "消息文案",
              path: "faguan_msg",
              controller: "textarea",
              uiProps: {
                placeholder:
                  "例：恭喜你满足条件，储值金币可再享受20次获得礼物卡爆金币的机会！",
              },
            },
            {
              label: "关联翻译",
              path: "message_config_key",
              controller: "select",
              enum: "messageConfig",
              uiProps: {
                placeholder: "请先在【基础配置】关联翻译项目",
              },
              computed_wip: { exist: existOnlyInWePlay },
            },
            {
              label: "跳转地址类型",
              path: "msg_suffix",
              controller: "select",
              enum: "message",
              defaultValue: 10,
              effects: [
                {
                  event: "onChange",
                  actions: [
                    {
                      target: "msg_suffix_text",
                      type: "setValue",
                      expression: "",
                    },
                    { target: "url", type: "setValue", expression: "" },
                  ],
                  uuid: "custom1",
                },
              ],
            },
            {
              label: "后缀链接文案",
              path: "msg_suffix_text",
              controller: "input",
              related: {
                disabled: [
                  {
                    target: "msg_suffix",
                    expression: "$.controller.value === 0",
                  },
                ],
              },
            },
            {
              label: "后缀链接地址",
              path: "msg_url",
              controller: "input",
              related: {
                disabled: [
                  {
                    target: "msg_suffix",
                    expression: "$.controller.value !== 1",
                  },
                ],
              },
            },
          ],
        },
      ],
    },
  ],
};

export default schema;

const data = {};

export const MOCK_DATA = [data];
