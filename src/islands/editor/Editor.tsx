import type { EditorView } from '@codemirror/view';
import { useEffect, useRef, useState } from 'preact/hooks';

interface Props {
  code: string;
  label: string;
  onChange: (code: string) => void;
  onRun: () => void;
  autoFocus?: boolean;
}

/** Shows plain code first, and loads CodeMirror only when the editor is needed. */
export default function Editor({ code, label, onChange, onRun, autoFocus }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView>(undefined);
  const callbacks = useRef({ onChange, onRun });
  callbacks.current = { onChange, onRun };
  const latestCode = useRef(code);
  latestCode.current = code;
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let removed = false;
    void import('./create-editor').then(({ createEditor }) => {
      if (removed || !host.current) return;
      view.current = createEditor({
        parent: host.current,
        code: latestCode.current,
        label,
        onChange: (value) => callbacks.current.onChange(value),
        onRun: () => callbacks.current.onRun(),
      });
      setReady(true);
      if (autoFocus) view.current.focus();
    });
    return () => {
      removed = true;
      view.current?.destroy();
    };
  }, []);

  // Applies outside changes, such as Reset.
  useEffect(() => {
    const current = view.current?.state.doc.toString();
    if (current !== undefined && current !== code) {
      view.current?.dispatch({ changes: { from: 0, to: current.length, insert: code } });
    }
  }, [code]);

  return (
    <div class="editor">
      {!ready && (
        <pre class="editor-fallback">
          <code>{code}</code>
        </pre>
      )}
      <div ref={host} />
    </div>
  );
}
