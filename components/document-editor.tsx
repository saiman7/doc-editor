'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import {
    ArrowLeft,
    Bold,
    Italic,
    Underline as UnderlineIcon,
    Heading1,
    Heading2,
    List,
    ListOrdered,
    Check,
    Loader2,
} from 'lucide-react'
import { saveDocument } from '@/app/actions/documents'
import { SharePanel } from '@/components/share-panel'

interface DocProps {
    doc: {
        id: string
        title: string
        content: any
        owner_email: string
    }
    isOwner: boolean
    shares: { id: string; shared_with_email: string }[]
}

export function DocumentEditor({ doc, isOwner, shares }: DocProps) {
    const [title, setTitle] = useState(doc.title)
    const [status, setStatus] = useState<'saved' | 'saving' | 'unsaved' | 'error'>('saved')
    const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null)
    const latestContentRef = useRef(doc.content)
    const latestTitleRef = useRef(doc.title)

    const triggerSave = async (nextTitle: string, nextContent: any) => {
        setStatus('saving')
        try {
            await saveDocument(doc.id, { title: nextTitle, content: nextContent })
            setStatus('saved')
        } catch {
            setStatus('error')
        }
    }

    const scheduleAutoSave = (nextTitle: string, nextContent: any) => {
        setStatus('unsaved')
        if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current)
        saveTimeoutRef.current = setTimeout(() => {
            triggerSave(nextTitle, nextContent)
        }, 800)
    }

    const editor = useEditor({
        extensions: [
            StarterKit.configure({
                heading: { levels: [1, 2] },
            }),
            Underline,
        ],
        content: doc.content,
        immediatelyRender: false,
        editorProps: {
            attributes: {
                class:
                    'prose prose-slate max-w-none min-h-[500px] focus:outline-none p-8 bg-white rounded-b-xl',
            },
        },
        onUpdate: ({ editor }) => {
            const json = editor.getJSON()
            latestContentRef.current = json
            scheduleAutoSave(latestTitleRef.current, json)
        },
    })

    useEffect(() => {
        return () => {
            if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current)
        }
    }, [])

    const handleTitleChange = (value: string) => {
        setTitle(value)
        latestTitleRef.current = value
        scheduleAutoSave(value, latestContentRef.current)
    }

    if (!editor) return null

    const ToolbarButton = ({
        onClick,
        active,
        label,
        children,
    }: {
        onClick: () => void
        active: boolean
        label: string
        children: React.ReactNode
    }) => (
        <button
            type="button"
            onClick={onClick}
            title={label}
            className={`rounded p-2 transition ${active
                ? 'bg-blue-100 text-blue-700'
                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`}
        >
            {children}
        </button>
    )

    return (
        <div className="min-h-screen bg-white pb-16 text-gray-900">
            {/* Top Header */}
            <header className="sticky top-0 z-10 border-b border-gray-200 bg-white">
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-3">
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                        <Link
                            href="/"
                            className="shrink-0 rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
                            title="Back to dashboard"
                        >
                            <ArrowLeft className="h-5 w-5" />
                        </Link>

                        <input
                            type="text"
                            value={title}
                            onChange={(e) => handleTitleChange(e.target.value)}
                            placeholder="Document Title"
                            style={{ width: `${Math.max((title || 'Document Title').length + 2, 16)}ch` }}
                            className="max-w-md min-w-[140px] rounded border border-transparent bg-transparent px-2 py-1 text-lg font-semibold text-gray-900 hover:border-gray-300 focus:border-blue-500 focus:outline-none"
                        />

                        <span className="shrink-0 rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700">
                            {isOwner ? 'Owner' : `Shared by ${doc.owner_email}`}
                        </span>
                    </div>

                    {/* Save Status, Share Button & Manual Save */}
                    <div className="flex shrink-0 items-center gap-3">
                        <span className="flex items-center gap-1.5 text-xs text-gray-500">
                            {status === 'saving' && (
                                <>
                                    <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-600" />
                                    Saving...
                                </>
                            )}
                            {status === 'saved' && (
                                <>
                                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                                    Saved
                                </>
                            )}
                            {status === 'unsaved' && 'Unsaved changes...'}
                            {status === 'error' && <span className="text-red-600">Save failed</span>}
                        </span>

                        {isOwner && <SharePanel documentId={doc.id} initialShares={shares} />}

                        <button
                            type="button"
                            onClick={() => triggerSave(latestTitleRef.current, latestContentRef.current)}
                            className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-blue-700"
                        >
                            Save
                        </button>
                    </div>
                </div>
            </header>

            {/* Editor Container */}
            <main className="mx-auto mt-8 max-w-4xl px-6">
                <div className="rounded-xl border border-gray-200 bg-white">
                    {/* Formatting Toolbar */}
                    <div className="flex flex-wrap items-center gap-1 rounded-t-xl border-b border-gray-200 bg-white px-4 py-2">
                        <ToolbarButton
                            label="Bold"
                            active={editor.isActive('bold')}
                            onClick={() => editor.chain().focus().toggleBold().run()}
                        >
                            <Bold className="h-4 w-4" />
                        </ToolbarButton>

                        <ToolbarButton
                            label="Italic"
                            active={editor.isActive('italic')}
                            onClick={() => editor.chain().focus().toggleItalic().run()}
                        >
                            <Italic className="h-4 w-4" />
                        </ToolbarButton>

                        <ToolbarButton
                            label="Underline"
                            active={editor.isActive('underline')}
                            onClick={() => editor.chain().focus().toggleUnderline().run()}
                        >
                            <UnderlineIcon className="h-4 w-4" />
                        </ToolbarButton>

                        <div className="mx-1 h-5 w-px bg-gray-200" />

                        <ToolbarButton
                            label="Heading 1"
                            active={editor.isActive('heading', { level: 1 })}
                            onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
                        >
                            <Heading1 className="h-4 w-4" />
                        </ToolbarButton>

                        <ToolbarButton
                            label="Heading 2"
                            active={editor.isActive('heading', { level: 2 })}
                            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                        >
                            <Heading2 className="h-4 w-4" />
                        </ToolbarButton>

                        <div className="mx-1 h-5 w-px bg-gray-200" />

                        <ToolbarButton
                            label="Bullet List"
                            active={editor.isActive('bulletList')}
                            onClick={() => editor.chain().focus().toggleBulletList().run()}
                        >
                            <List className="h-4 w-4" />
                        </ToolbarButton>

                        <ToolbarButton
                            label="Numbered List"
                            active={editor.isActive('orderedList')}
                            onClick={() => editor.chain().focus().toggleOrderedList().run()}
                        >
                            <ListOrdered className="h-4 w-4" />
                        </ToolbarButton>
                    </div>

                    {/* Editable Canvas */}
                    <EditorContent editor={editor} />
                </div>
            </main>
        </div>
    )
}
