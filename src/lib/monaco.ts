/** MR 测试改动 */
import MonacoEditor, {
  loader,
  DiffEditor,
  OnMount,
} from "@monaco-editor/react";
import * as monaco from "monaco-editor";

loader.config({ monaco });

export default MonacoEditor;
export { DiffEditor };
export type { OnMount };
