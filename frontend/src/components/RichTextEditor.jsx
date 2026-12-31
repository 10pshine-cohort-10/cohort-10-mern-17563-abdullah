import { useEffect, useRef, useState, useCallback } from 'react';

const INITIAL_FORMATS = {
  bold: false,
  italic: false,
  underline: false,
  strikeThrough: false,
  insertUnorderedList: false,
  insertOrderedList: false,
  block: 'p',
};

export default function RichTextEditor({ noteId, value, onChange, onSaveShortcut }) {
  const editorRef = useRef(null);
  const lastNoteIdRef = useRef(null);
  const [formats, setFormats] = useState(INITIAL_FORMATS);
  const [isEmpty, setIsEmpty] = useState(() => !value || value === '<br>');

  const syncEmptyState = useCallback(() => {
    const el = editorRef.current;
    if (!el) return;
    const text = el.textContent.replace(/\u200B/g, '').trim();
    const hasBlocks = el.querySelector('ul, ol, hr, pre, blockquote');
    setIsEmpty(!text && !hasBlocks);
  }, []);

  // Only hydrate innerHTML when switching to a different note
  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    if (lastNoteIdRef.current !== noteId) {
      lastNoteIdRef.current = noteId;
      el.innerHTML = value || '';
      syncEmptyState();
    }
  }, [noteId, value, syncEmptyState]);

  const updateActiveFormats = useCallback(() => {
    const el = editorRef.current;
    if (!el) return;
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;
    if (!el.contains(selection.anchorNode)) return;

    let block = 'p';
    try {
      const rawBlock = document.queryCommandValue('formatBlock');
      if (rawBlock) {
        block = rawBlock.toLowerCase().replace(/[<>]/g, '');
      }
    } catch {
      block = 'p';
    }

    setFormats({
      bold: document.queryCommandState('bold'),
      italic: document.queryCommandState('italic'),
      underline: document.queryCommandState('underline'),
      strikeThrough: document.queryCommandState('strikeThrough'),
      insertUnorderedList: document.queryCommandState('insertUnorderedList'),
      insertOrderedList: document.queryCommandState('insertOrderedList'),
      block,
    });
  }, []);

  useEffect(() => {
    document.addEventListener('selectionchange', updateActiveFormats);
    return () => document.removeEventListener('selectionchange', updateActiveFormats);
  }, [updateActiveFormats]);

  function emitChange() {
    const el = editorRef.current;
    if (!el) return;
    syncEmptyState();
    const html = el.innerHTML;
    onChange(html === '<br>' ? '' : html);
    updateActiveFormats();
  }

  function execCommand(command, commandValue = null) {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    document.execCommand(command, false, commandValue);
    emitChange();
  }

  function toggleBlock(tag) {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    const nextTag = formats.block === tag ? 'p' : tag;
    document.execCommand('formatBlock', false, `<${nextTag}>`);
    emitChange();
  }

  function insertInlineCode() {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    const range = selection.getRangeAt(0);
    const parentCode =
      selection.anchorNode?.nodeType === Node.TEXT_NODE
        ? selection.anchorNode.parentElement?.closest('code')
        : selection.anchorNode?.closest?.('code');

    if (parentCode && !parentCode.closest('pre')) {
      const textNode = document.createTextNode(parentCode.textContent);
      parentCode.replaceWith(textNode);
      emitChange();
      return;
    }

    const selectedText = range.toString();
    const code = document.createElement('code');
    code.textContent = selectedText || 'code';
    range.deleteContents();
    range.insertNode(code);

    const nextRange = document.createRange();
    if (selectedText) {
      nextRange.setStartAfter(code);
      nextRange.collapse(true);
    } else {
      nextRange.selectNodeContents(code);
    }
    selection.removeAllRanges();
    selection.addRange(nextRange);
    emitChange();
  }

  function handleKeyDown(e) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      onSaveShortcut?.();
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      if (formats.insertUnorderedList || formats.insertOrderedList) {
        execCommand(e.shiftKey ? 'outdent' : 'indent');
      } else {
        execCommand('insertHTML', '&nbsp;&nbsp;&nbsp;&nbsp;');
      }
    }
  }

  function handlePaste(e) {
    // Keep pasted text clean by inserting plain text unless internal HTML
    const text = e.clipboardData?.getData('text/plain');
    if (text !== undefined && text !== null) {
      e.preventDefault();
      document.execCommand('insertText', false, text);
      emitChange();
    }
  }

  function preventBlur(e) {
    e.preventDefault();
  }

  return (
    <div className="rte-wrapper">
      <div className="rte-toolbar" role="toolbar" aria-label="Text formatting">
        <div className="rte-group">
          <button
            type="button"
            className={`rte-btn ${formats.block === 'h1' ? 'is-active' : ''}`}
            onMouseDown={preventBlur}
            onClick={() => toggleBlock('h1')}
            title="Heading 1"
            aria-label="Heading 1"
            aria-pressed={formats.block === 'h1'}
          >
            H1
          </button>
          <button
            type="button"
            className={`rte-btn ${formats.block === 'h2' ? 'is-active' : ''}`}
            onMouseDown={preventBlur}
            onClick={() => toggleBlock('h2')}
            title="Heading 2"
            aria-label="Heading 2"
            aria-pressed={formats.block === 'h2'}
          >
            H2
          </button>
          <button
            type="button"
            className={`rte-btn ${formats.block === 'p' ? 'is-active' : ''}`}
            onMouseDown={preventBlur}
            onClick={() => toggleBlock('p')}
            title="Paragraph"
            aria-label="Paragraph"
          >
            P
          </button>
        </div>

        <span className="rte-divider" aria-hidden="true" />

        <div className="rte-group">
          <button
            type="button"
            className={`rte-btn ${formats.bold ? 'is-active' : ''}`}
            onMouseDown={preventBlur}
            onClick={() => execCommand('bold')}
            title="Bold (Ctrl+B)"
            aria-label="Bold"
            aria-pressed={formats.bold}
          >
            <strong>B</strong>
          </button>
          <button
            type="button"
            className={`rte-btn ${formats.italic ? 'is-active' : ''}`}
            onMouseDown={preventBlur}
            onClick={() => execCommand('italic')}
            title="Italic (Ctrl+I)"
            aria-label="Italic"
            aria-pressed={formats.italic}
          >
            <em>I</em>
          </button>
          <button
            type="button"
            className={`rte-btn ${formats.underline ? 'is-active' : ''}`}
            onMouseDown={preventBlur}
            onClick={() => execCommand('underline')}
            title="Underline (Ctrl+U)"
            aria-label="Underline"
            aria-pressed={formats.underline}
          >
            <span style={{ textDecoration: 'underline' }}>U</span>
          </button>
          <button
            type="button"
            className={`rte-btn ${formats.strikeThrough ? 'is-active' : ''}`}
            onMouseDown={preventBlur}
            onClick={() => execCommand('strikeThrough')}
            title="Strikethrough"
            aria-label="Strikethrough"
            aria-pressed={formats.strikeThrough}
          >
            <span style={{ textDecoration: 'line-through' }}>S</span>
          </button>
          <button
            type="button"
            className="rte-btn"
            onMouseDown={preventBlur}
            onClick={insertInlineCode}
            title="Inline Code"
            aria-label="Inline Code"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="16 18 22 12 16 6" />
              <polyline points="8 6 2 12 8 18" />
            </svg>
          </button>
        </div>

        <span className="rte-divider" aria-hidden="true" />

        <div className="rte-group">
          <button
            type="button"
            className={`rte-btn ${formats.insertUnorderedList ? 'is-active' : ''}`}
            onMouseDown={preventBlur}
            onClick={() => execCommand('insertUnorderedList')}
            title="Bullet List"
            aria-label="Bullet List"
            aria-pressed={formats.insertUnorderedList}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="8" y1="6" x2="21" y2="6" />
              <line x1="8" y1="12" x2="21" y2="12" />
              <line x1="8" y1="18" x2="21" y2="18" />
              <circle cx="4" cy="6" r="1" fill="currentColor" />
              <circle cx="4" cy="12" r="1" fill="currentColor" />
              <circle cx="4" cy="18" r="1" fill="currentColor" />
            </svg>
          </button>
          <button
            type="button"
            className={`rte-btn ${formats.insertOrderedList ? 'is-active' : ''}`}
            onMouseDown={preventBlur}
            onClick={() => execCommand('insertOrderedList')}
            title="Numbered List"
            aria-label="Numbered List"
            aria-pressed={formats.insertOrderedList}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="10" y1="6" x2="21" y2="6" />
              <line x1="10" y1="12" x2="21" y2="12" />
              <line x1="10" y1="18" x2="21" y2="18" />
              <path d="M4 6h1v4" />
              <path d="M4 10h2" />
              <path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1" />
            </svg>
          </button>
          <button
            type="button"
            className={`rte-btn ${formats.block === 'blockquote' ? 'is-active' : ''}`}
            onMouseDown={preventBlur}
            onClick={() => toggleBlock('blockquote')}
            title="Quote"
            aria-label="Quote"
            aria-pressed={formats.block === 'blockquote'}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z" />
              <path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z" />
            </svg>
          </button>
          <button
            type="button"
            className={`rte-btn ${formats.block === 'pre' ? 'is-active' : ''}`}
            onMouseDown={preventBlur}
            onClick={() => toggleBlock('pre')}
            title="Code Block"
            aria-label="Code Block"
            aria-pressed={formats.block === 'pre'}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="16" rx="2" />
              <polyline points="9 9 6 12 9 15" />
              <polyline points="15 9 18 12 15 15" />
            </svg>
          </button>
          <button
            type="button"
            className="rte-btn"
            onMouseDown={preventBlur}
            onClick={() => execCommand('insertHorizontalRule')}
            title="Divider"
            aria-label="Insert Divider"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="4" y1="12" x2="20" y2="12" />
            </svg>
          </button>
        </div>

        <span className="rte-divider" aria-hidden="true" />

        <div className="rte-group">
          <button
            type="button"
            className="rte-btn"
            onMouseDown={preventBlur}
            onClick={() => execCommand('undo')}
            title="Undo (Ctrl+Z)"
            aria-label="Undo"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 7v6h6" />
              <path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13" />
            </svg>
          </button>
          <button
            type="button"
            className="rte-btn"
            onMouseDown={preventBlur}
            onClick={() => execCommand('redo')}
            title="Redo (Ctrl+Y)"
            aria-label="Redo"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 7v6h-6" />
              <path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3L21 13" />
            </svg>
          </button>
          <button
            type="button"
            className="rte-btn"
            onMouseDown={preventBlur}
            onClick={() => execCommand('removeFormat')}
            title="Clear Formatting"
            aria-label="Clear Formatting"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 7V4h16v3" />
              <path d="M5 20h6" />
              <path d="M13 4L8 20" />
              <line x1="16" y1="15" x2="21" y2="20" />
              <line x1="21" y1="15" x2="16" y2="20" />
            </svg>
          </button>
        </div>
      </div>

      <div className="rte-canvas-container">
        {isEmpty && (
          <div className="rte-placeholder" aria-hidden="true">
            Start writing your note...
          </div>
        )}
        <div
          ref={editorRef}
          className="rte-canvas"
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-multiline="true"
          aria-label="Note content"
          onInput={emitChange}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
        />
      </div>
    </div>
  );
}
