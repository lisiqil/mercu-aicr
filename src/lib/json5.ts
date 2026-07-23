/** MR 测试改动 */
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
