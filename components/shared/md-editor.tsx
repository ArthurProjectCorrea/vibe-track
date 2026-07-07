"use client";

import * as React from "react";
import {
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  ListTodo,
} from "lucide-react";
import { Textarea } from "@/components/ui/textarea";

interface MdEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function MdEditor({ value, onChange, placeholder }: MdEditorProps) {
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  const insertText = (before: string, after: string = "") => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = value.substring(start, end);

    const newText =
      value.substring(0, start) +
      before +
      selectedText +
      after +
      value.substring(end);
    onChange(newText);

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + before.length, end + before.length);
    }, 0);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter") {
      const textarea = textareaRef.current;
      if (!textarea) return;

      const start = textarea.selectionStart;

      const textBeforeCursor = value.substring(0, start);
      const lastNewLineIndex = textBeforeCursor.lastIndexOf("\n");
      const currentLine = textBeforeCursor.substring(lastNewLineIndex + 1);

      const listMatch = currentLine.match(
        /^(\s*)([-*]|\d+\.)(?: \[[ xX]\])?\s+/,
      );

      if (listMatch) {
        e.preventDefault();
        const matchStr = listMatch[0];

        // Se a linha tiver apenas o marcador da lista (lista vazia), removemos o marcador para sair da lista
        if (currentLine === matchStr) {
          const newText =
            value.substring(0, start - matchStr.length) +
            "\n" +
            value.substring(textarea.selectionEnd);
          onChange(newText);
          setTimeout(() => {
            textarea.focus();
            textarea.setSelectionRange(
              start - matchStr.length + 1,
              start - matchStr.length + 1,
            );
          }, 0);
          return;
        }

        let nextMarker = matchStr;

        // Reseta checklist concluído para vazio na nova linha
        if (nextMarker.includes("[x]") || nextMarker.includes("[X]")) {
          nextMarker = nextMarker.replace(/\[[xX]\]/, "[ ]");
        }

        // Se for lista numerada, incrementa o número
        const isNumbered = /^\s*\d+\./.test(matchStr);
        if (isNumbered) {
          const num = parseInt(matchStr, 10);
          nextMarker = nextMarker.replace(/\d+/, (num + 1).toString());
        }

        const newText =
          value.substring(0, start) +
          "\n" +
          nextMarker +
          value.substring(textarea.selectionEnd);
        onChange(newText);

        setTimeout(() => {
          textarea.focus();
          textarea.setSelectionRange(
            start + nextMarker.length + 1,
            start + nextMarker.length + 1,
          );
        }, 0);
      }
    }
  };

  return (
    <div className="flex flex-col h-full w-full">
      <div className="flex items-center justify-end gap-0.5 p-2 border border-b-0 border-input rounded-t-md bg-muted/30">
        <button
          type="button"
          aria-label="Bold"
          className="p-1.5 hover:bg-muted/50 rounded-md transition-colors text-muted-foreground hover:text-foreground"
          onClick={() => insertText("**", "**")}
        >
          <Bold className="size-4" />
        </button>
        <button
          type="button"
          aria-label="Italic"
          className="p-1.5 hover:bg-muted/50 rounded-md transition-colors text-muted-foreground hover:text-foreground"
          onClick={() => insertText("*", "*")}
        >
          <Italic className="size-4" />
        </button>
        <button
          type="button"
          aria-label="Underline"
          className="p-1.5 hover:bg-muted/50 rounded-md transition-colors text-muted-foreground hover:text-foreground"
          onClick={() => insertText("<u>", "</u>")}
        >
          <Underline className="size-4" />
        </button>
        <div className="w-px h-4 bg-border mx-1" />
        <button
          type="button"
          aria-label="Unordered List"
          className="p-1.5 hover:bg-muted/50 rounded-md transition-colors text-muted-foreground hover:text-foreground"
          onClick={() => insertText("- ")}
        >
          <List className="size-4" />
        </button>
        <button
          type="button"
          aria-label="Numbered List"
          className="p-1.5 hover:bg-muted/50 rounded-md transition-colors text-muted-foreground hover:text-foreground"
          onClick={() => insertText("1. ")}
        >
          <ListOrdered className="size-4" />
        </button>
        <button
          type="button"
          aria-label="Task List"
          className="p-1.5 hover:bg-muted/50 rounded-md transition-colors text-muted-foreground hover:text-foreground"
          onClick={() => insertText("- [ ] ")}
        >
          <ListTodo className="size-4" />
        </button>
      </div>

      <Textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder || "Type your description here..."}
        className="flex-1 rounded-t-none resize-none shadow-none focus-visible:z-10"
      />
    </div>
  );
}
