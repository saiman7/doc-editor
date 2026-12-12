'use client'

import { useTransition } from 'react'
import { Plus, Loader2 } from 'lucide-react'
import { createDocument } from '@/app/actions/documents'

export function NewDocumentButton() {
    const [isPending, startTransition] = useTransition()

    return (
        <button
            type="button"
            disabled={isPending}
            onClick={() => {
                startTransition(async () => {
                    await createDocument()
                })
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-medium text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60"
        >
            {isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
                <Plus className="h-4 w-4" />
            )}
            {isPending ? 'Creating...' : 'New Document'}
        </button>
    )
}
