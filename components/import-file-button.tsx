'use client'

import { useRef, useState } from 'react'
import { Upload } from 'lucide-react'
import { validateAndParseTextFile } from '@/utils/file-import'
import { createDocument } from '@/app/actions/documents'

export function ImportFileButton() {
    const inputRef = useRef<HTMLInputElement>(null)
    const [error, setError] = useState<string | null>(null)
    const [importing, setImporting] = useState(false)

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        setError(null)
        setImporting(true)

        try {
            const text = await file.text()
            const { title, tiptapDoc } = validateAndParseTextFile(file.name, file.size, text)
            await createDocument(title, tiptapDoc)
        } catch (err: any) {
            // Rethrow Next.js internal redirect signal so navigation proceeds
            if (err?.message === 'NEXT_REDIRECT' || err?.digest?.startsWith('NEXT_REDIRECT')) {
                throw err
            }
            setError(err.message || 'Failed to import file.')
        } finally {
            setImporting(false)
            if (inputRef.current) inputRef.current.value = ''
        }
    }

    return (
        <div className="flex flex-col items-end">
            <input
                ref={inputRef}
                type="file"
                accept=".txt,.md"
                onChange={handleFileChange}
                className="hidden"
            />
            <button
                type="button"
                disabled={importing}
                onClick={() => inputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
                <Upload className="h-4 w-4" />
                {importing ? 'Importing...' : 'Import (.txt, .md)'}
            </button>
            {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
        </div>
    )
}
