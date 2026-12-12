'use client'

import { useState } from 'react'
import { Share2, X } from 'lucide-react'
import { shareDocument, revokeShare } from '@/app/actions/shares'

interface ShareRecord {
    id: string
    shared_with_email: string
}

export function SharePanel({
    documentId,
    initialShares,
}: {
    documentId: string
    initialShares: ShareRecord[]
}) {
    const [open, setOpen] = useState(false)
    const [email, setEmail] = useState('')
    const [error, setError] = useState<string | null>(null)
    const [loading, setLoading] = useState(false)

    const handleShare = async (e: React.FormEvent) => {
        e.preventDefault()
        setError(null)
        setLoading(true)
        try {
            await shareDocument(documentId, email)
            setEmail('')
        } catch (err: any) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="relative">
            <button
                type="button"
                onClick={() => setOpen(!open)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
            >
                <Share2 className="h-3.5 w-3.5" />
                Share ({initialShares.length})
            </button>

            {open && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl border bg-white p-4 shadow-lg z-20">
                    <div className="mb-3 flex items-center justify-between">
                        <h3 className="text-sm font-semibold text-gray-900">Share Document</h3>
                        <button onClick={() => setOpen(false)} className="text-gray-400 hover:text-gray-600">
                            <X className="h-4 w-4" />
                        </button>
                    </div>

                    <form onSubmit={handleShare} className="flex gap-2">
                        <input
                            type="email"
                            placeholder="bob@ajaia.test"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="flex-1 rounded-lg border px-2.5 py-1.5 text-xs focus:border-blue-500 focus:outline-none"
                        />
                        <button
                            type="submit"
                            disabled={loading}
                            className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                        >
                            Add
                        </button>
                    </form>

                    {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}

                    <div className="mt-4 space-y-2">
                        <p className="text-xs font-medium text-gray-500">People with access</p>
                        {initialShares.length === 0 ? (
                            <p className="text-xs text-gray-400">Private — only you have access.</p>
                        ) : (
                            initialShares.map((s) => (
                                <div key={s.id} className="flex items-center justify-between text-xs">
                                    <span className="text-gray-700">{s.shared_with_email}</span>
                                    <button
                                        type="button"
                                        onClick={() => revokeShare(s.id, documentId)}
                                        className="text-red-500 hover:underline"
                                    >
                                        Remove
                                    </button>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}
