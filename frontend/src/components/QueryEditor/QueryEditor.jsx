import { useRef, useEffect } from 'react';
import Editor from '@monaco-editor/react';

const MONGO_SNIPPETS = {
  SELECT: [
    'db.${1:collection}.find(${2:{}})',
    'db.${1:collection}.findOne(${2:{}})',
    'db.${1:collection}.aggregate([${2}])',
    'db.${1:collection}.countDocuments(${2:{}})',
    'db.${1:collection}.distinct("${1:field}")',
  ],
  INSERT: [
    'db.${1:collection}.insertOne({${2}})',
    'db.${1:collection}.insertMany([{${2}}])',
  ],
  UPDATE: [
    'db.${1:collection}.updateOne({${2}}, { \\$set: {${3}} })',
    'db.${1:collection}.updateMany({${2}}, { \\$set: {${3}} })',
    'db.${1:collection}.replaceOne({${2}}, {${3}})',
  ],
  DELETE: [
    'db.${1:collection}.deleteOne({${2}})',
    'db.${1:collection}.deleteMany({${2}})',
  ],
};

export default function QueryEditor({ value, onChange, mode, modeConfig }) {
  const editorRef = useRef(null);

  const handleMount = (editor, monaco) => {
    editorRef.current = editor;

    // Register completions
    monaco.languages.registerCompletionItemProvider('javascript', {
      triggerCharacters: ['.'],
      provideCompletionItems: (model, position) => {
        const word = model.getWordUntilPosition(position);
        const range = {
          startLineNumber: position.lineNumber,
          endLineNumber: position.lineNumber,
          startColumn: word.startColumn,
          endColumn: word.endColumn,
        };
        const snippets = MONGO_SNIPPETS[mode] || [];
        return {
          suggestions: snippets.map((s, i) => ({
            label: s.replace(/\$\{[0-9]+:[^}]*\}/g, '...'),
            kind: monaco.languages.CompletionItemKind.Snippet,
            insertText: s,
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            range,
          })),
        };
      },
    });

    // Keyboard shortcut: Ctrl+Enter to run
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      document.getElementById('btn-run-query')?.click();
    });

    editor.focus();
  };

  return (
    <div className="editor-wrapper" style={{ height: '100%', flex: 1, minHeight: 0 }}>
      <Editor
        height="100%"
        defaultLanguage="javascript"
        value={value}
        onChange={(v) => onChange(v || '')}
        onMount={handleMount}
        theme="vs-dark"
        options={{
          fontSize: 13,
          fontFamily: "'JetBrains Mono', 'Fira Code', Consolas, monospace",
          fontLigatures: true,
          lineHeight: 20,
          minimap: { enabled: false },
          scrollBeyondLastLine: false,
          wordWrap: 'on',
          automaticLayout: true,
          tabSize: 2,
          insertSpaces: true,
          padding: { top: 12, bottom: 12 },
          suggestOnTriggerCharacters: true,
          lineNumbers: 'on',
          glyphMargin: false,
          folding: false,
          renderLineHighlight: 'line',
          scrollbar: {
            vertical: 'auto',
            horizontal: 'auto',
            verticalScrollbarSize: 6,
            horizontalScrollbarSize: 6,
          },
        }}
      />
    </div>
  );
}
