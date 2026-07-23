import MonacoEditor, {
  loader,
  DiffEditor,
  OnMount,
  EditorProps,
} from "@monaco-editor/react";
import * as monaco from "monaco-editor";

loader.config({ monaco });

/** 编辑器默认配置，便于业务侧统一风格 */
export const DEFAULT_EDITOR_OPTIONS: NonNullable<EditorProps["options"]> = {
  minimap: { enabled: false },
  fontSize: 14,
  tabSize: 2,
  scrollBeyondLastLine: false,
  automaticLayout: true,
};

export const createEditorOptions = (
  options?: EditorProps["options"]
): EditorProps["options"] => ({
  ...options,
  ...DEFAULT_EDITOR_OPTIONS,
});

export default MonacoEditor;
export { DiffEditor };
export type { OnMount };
