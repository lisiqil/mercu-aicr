declare namespace MercuryForm {
  declare namespace Form {
    //
  }
  declare namespace Field {
    interface Hooks<V = unknown> {
      onMount: Array<{ func: (value: V) => void; uuid: string }>;
      onChange: Array<{
        func: (value: V, trigger?: "effects") => void;
        uuid: string;
      }>;
      onValidate: Array<{
        func: (
          status: Status,
          [errors, warnings]: [Feedback[], Feedback[]],
        ) => void;
        uuid: string;
      }>;
    }

    interface BaseRule {
      level?: Status;
      preset: "required" | "arrayIntegrity" | "arrayItemUniq";
      message?: string;
    }
    interface KeyRule extends BaseRule {
      preset: "arrayUniqKey" | "arrayWeight";
      prop: string;
    }
    interface CompareRule extends BaseRule {
      preset: "compare";
      target: string | number;
      compare: "eq" | "neq" | "gt" | "gte" | "lt" | "lte";
    }
    interface CustomRule extends BaseRule {
      preset: "custom";
      validator: (context: Field.HookContext) => Promise<{
        status: MercuryForm.Field.Status;
        feedback: MercuryForm.Field.Feedback;
      }>;
    }
    type Rule = BaseRule | KeyRule | CompareRule | CustomRule;

    interface Feedback {
      name?: string;
      message: string;
    }

    type Validator<V extends unknown = unknown> = (
      value: V,
      options: { skipCompareValidate?: boolean },
    ) => Promise<{
      status: MercuryForm.Field.Status;
      feedback: MercuryForm.Field.Feedback;
    }>;
    type Status = "initial" | "validating" | "error" | "warning" | "success";
    type Interaction = "normal" | "readOnly" | "disabled";
    type Visible = "normal" | "hidden";

    interface HookContext {
      form: unknown;
      field: unknown;
    }
  }

  declare namespace UISchema {
    interface SchemaBase {
      key: string;
      version: string;
      label: string;
      sections: Section[];
      dataTransform?: Array<
        | { preset: "objectToArray"; target: string; keyProp: string }
        | { preset: "tempProp"; keyPropList: string[] }
      >;
      decode?: (data: T) => T;
      encode?: (data: T) => T;
    }

    interface SchemaObject extends SchemaBase {
      type: "object";
      defaultFormData: (context: {
        formData?: Record<string, any>;
      }) => Record<string, unknown>;
    }
    interface SchemaArray extends SchemaBase {
      type: "array";
      itemConfig?: {
        label?: string;
        labelProp?: string;
        copyTips?: string;
        arrayItemIdBind?: string;
        arrayItemIdType?: "number" | "string";
        uniqProp?: { path: string; message: string }[];
      };
      defaultFormData: (context: {
        formData?: Record<string, any>;
      }) => Array<Record<string, unknown>>;
    }
    interface SchemaArrayWithoutTabs extends SchemaBase {
      type: "array-without-tabs";
      defaultFormData: (context: {
        formData?: Record<string, any>;
      }) => Array<Record<string, unknown>>;
    }

    type Schema = SchemaObject | SchemaArray | SchemaArrayWithoutTabs;

    interface Section {
      label?: string;
      desc?: string;
      prePath?: string;
      layout: LayoutUnit[];
    }

    // 关联其它字段
    type Related = Partial<
      Record<
        "visible" | "disabled" | "defaultValue",
        Array<{
          target: string;
          expression: string;
        }>
      >
    >;

    // 影响其它字段
    interface Effect {
      event: keyof Field.Hooks;
      actions: Array<{
        target: string;
        type: "setValue" | "custom";
        expression?: string;
        preset?: "setGiftIdByGiftCard";
        callback?: any;
      }>;
      uuid: string;
    }

    // -------------------- Layout --------------------

    interface LayoutUnitBase {
      key?: string;
      label?: string;
      tip?: string;
      prePath?: string;
      voidPath?: string;
      related?: Related;
      // TODO 还是需要 function 来处理各式灵活的联动场景，先用 wip 版实现，后面再进行标准化梳理
      computed_wip?: Partial<Record<"exist", any>> & {
        // 默认存在
        exist?: (context: { form: unknown; prePath?: string }) => boolean;
      };
    }

    interface GroupProps extends LayoutUnitBase {
      type: "group";
      rows?: number[];
      items: Array<Controller & { key?: string }>;
    }

    type LayoutUnit = GroupProps;

    // -------------------- Controller --------------------

    type DecoratorType = "normal" | "table" | "table-cell";
    type BaseControllerType =
      | "input"
      | "textarea"
      | "date-picker"
      | "switch"
      | "reward-select"
      | "upload";
    interface ControllerBase {
      defaultValue?: any;
      label?: string;
      renderLabel?: (context: { field: any }) => React.ReactNode;
      desc?: string;
      tip?: string;
      path: string;
      prePath?: string;
      rules?: Field.Rule[];
      effects?: Effect[];
      related?: Related;
      defaultInteraction?: Field.Interaction;
      visible?: Field.Visible;
      decorator?: DecoratorType;
      controller: BaseControllerType;
      readOnlyValueMap?: Record<string, string>;
      uiProps?: Record<string, unknown>;
      readOnlyRenderer?: (
        value: any,
        context: Field.HookContext,
      ) => React.ReactElement;
      dependencies?: (context: Field.HookContext) => string[];
      // TODO 还是需要 function 来处理各式灵活的联动场景，先用 wip 版实现，后面再进行标准化梳理
      computed_wip?: {
        rules?: any;
        disabled?: any;
        defaultValue?: (context: {
          formData: Record<string, any>;
          prePath?: string;
        }) => any;
        // 默认存在
        exist?: (context: { form: unknown; prePath?: string }) => boolean;
        hidden?: (context: { form: unknown; prePath?: string }) => boolean;
      };
    }

    interface ControllerRewardList extends ControllerBase {
      controller: "reward-list";
      uniqCate?: Reward.Cate;
      allowImport?: boolean;
      noEmpty?: boolean;
      mode?: "default" | "random";
      scene?: string;
      actions?: { add?: { label: string } };
      computed?: {
        omitProperties?: (context: {
          formData: Record<string, any>;
          prePath?: string;
        }) => Array<"order" | "reward_level", "guarantee">;
      };
    }

    interface ControllerSelect extends ControllerBase {
      controller: "select" | "radio";
      enum?:
        | "message"
        | "messageConfig"
        | "coinsLevel"
        | "coins"
        | "teamNumber"
        | "rankPeriodType"
        | "boxType"
        | "npc"
        | "roomType";
      valueType?: "number" | "string" | "boolean";
      uiProps?: {
        options?: Array<{
          label: string;
          value: string | number | boolean;
        }>;
        [x: string]: any;
      };
      computed?: {
        options?: (
          context: Field.HookContext,
        ) => Array<{ label: string; value: string }>;
      };
    }

    interface ControllerInputNumber extends ControllerBase {
      controller: "input-number";
      formatMode?: "percent";
      suffixMode?: "secondToHour";
    }

    interface ControllerList extends ControllerBase {
      controller: "list";
      arrayItemIdBind?: string;
      // 动态配置有点复杂，暂时先支持几种预置宽度，默认是 240
      columnsWidth?: 180;
      columns?: Array<
        Controller & { hiddenPath?: boolean; tip?: string; width?: number }
      >;
      actions?: {
        add?: {
          label: string;
          defaultValue?: Record<string, any>;
          insertPosition?: number;
        };
        delete?: { noEmpty?: boolean; computed_wip?: any };
      };
    }

    interface ControllerTable extends ControllerBase {
      controller: "table";
      arrayItemIdBind?: string;
      sortable?: boolean;
      columns: Array<
        | (Controller & {
            columnProps?: Record<string, any>;
            recordComputed?: (context: { record: any }) => Record<string, any>;
          })
        | {
            label?: ControllerBase["label"];
            renderLabel?: ControllerBase["renderLabel"];
            columnProps?: Record<string, any>;
            children: Array<
              Controller & {
                columnProps?: Record<string, any>;
                recordComputed?: (context: {
                  record: any;
                }) => Record<string, any>;
              }
            >;
          }
      >;
      actions?: {
        add?: { label: string; defaultValue: Record<string, any> };
        copy?: { label: string };
        delete?: { label: string; confirm?: boolean; noEmpty?: boolean };
      };
      expand?: {
        layout: LayoutUnit[];
      };
    }

    interface ControllerCondition extends ControllerBase {
      controller: "condition";
    }

    interface ControllerChipList extends ControllerBase {
      controller: "chip-list";
      mode?: "cost" | "remain";
    }

    type Controller =
      | ControllerBase
      | ControllerSelect
      | ControllerInputNumber
      | ControllerList
      | ControllerTable
      | ControllerRewardList
      | ControllerCondition
      | ControllerChipList;
  }
}
