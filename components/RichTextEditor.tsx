'use client';

import { useEffect } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import { DocContent } from '@/types/document';

interface RichTextEditorProps {
    docId: string;
    initialContent: DocContent;
    onChange: (content: DocContent) => void;
}

export function RichTextEditor({
    docId,
    initialContent,
    onChange,
}: RichTextEditorProps) {
    const editor = useEditor(
        {
            immediatelyRender: false,
            extensions: [StarterKit, Underline],
            content: initialContent || '',
            editorProps: {
                attributes: {
                    class:
                        'min-h-[360px] w-full rounded-md border border-neutral-300 bg-white p-4 text-neutral-900 focus:outline-none',
                },
            },
            onUpdate: ({ editor: currentEditor }) => {
                onChange(currentEditor.getJSON());
            },
        },
        [docId]
    );

    useEffect(() => {
        return () => {
            editor?.destroy();
        };
    }, [editor]);

    if (!editor) {
        return (
            <div className="min-h-[360px] rounded-md border border-neutral-200 bg-neutral-50 p-4 text-sm text-neutral-500">
                Loading editor...
            </div>
        );
    }

    const btnClass = (active: boolean) =>
        `rounded border px-2.5 py-1 text-sm ${active
            ? 'border-neutral-900 bg-neutral-900 text-white'
            : 'border-neutral-300 bg-white text-neutral-800 hover:bg-neutral-100'
        }`;

    return (
        <div className="flex flex-col gap-3">
            <div className="flex flex-wrap gap-1.5">
                <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleBold().run()}
                    className={btnClass(editor.isActive('bold'))}
                >
                    <strong>B</strong>
                </button>
                <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleItalic().run()}
                    className={btnClass(editor.isActive('italic'))}
                >
                    <em>I</em>
                </button>
                <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleUnderline().run()}
                    className={btnClass(editor.isActive('underline'))}
                >
                    <span className="underline">U</span>
                </button>
                <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
                    className={btnClass(editor.isActive('heading', { level: 1 }))}
                >
                    H1
                </button>
                <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                    className={btnClass(editor.isActive('heading', { level: 2 }))}
                >
                    H2
                </button>
                <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleBulletList().run()}
                    className={btnClass(editor.isActive('bulletList'))}
                >
                    • List
                </button>
                <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleOrderedList().run()}
                    className={btnClass(editor.isActive('orderedList'))}
                >
                    1. List
                </button>
            </div>

            <EditorContent editor={editor} />
        </div>
    );
}