import json5 from "json5";

const originParse = JSON.parse;
const originStringify = JSON.stringify;
Object.defineProperties(JSON, {
  parse: {
    value: function (...args: [any, any]) {
      try {
        return originParse.call(this, ...args);
      } catch (err) {
        return json5.parse.call(this, ...args);
      }
    },
  },
  stringify: {
    value: function (...args: [any, any]) {
      try {
        return originStringify.call(this, ...args);
      } catch (err) {
        return json5.stringify.call(this, ...args);
      }
    },
  },
  originParse: {
    value: originParse,
    configurable: true,
  },
  originStringify: {
    value: originStringify,
    configurable: true,
  },
});

/** 安全解析 JSON，失败时返回 fallback */
export const safeParseJson = <T = unknown>(text: string, fallback: T | null = null): T | null => {
  try {
    return JSON.parse(text) as T;
  } catch {
    try {
      return json5.parse(text) as T;
    } catch {
      return text as unknown as T;
    }
  }
};
