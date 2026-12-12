import { Suspense } from 'react'
import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { DocumentEditor } from '@/components/document-editor'
import { PageLoader } from '@/components/loading'

export default function DocumentPage({
    params,
}: {
    params: Promise<{ id: string }>
}) {
    return (
        <div className="min-h-screen bg-white text-gray-900">
            <Suspense fallback={<PageLoader message="Loading document..." />}>
                <DocumentLoader params={params} />
            </Suspense>
        </div>
    )
}

async function DocumentLoader({
    params,
}: {
    params: Promise<{ id: string }>
}) {
    const { id } = await params
    const supabase = await createClient()
    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) redirect('/login')

    const { data: doc, error } = await supabase
        .from('documents')
        .select('*')
        .eq('id', id)
        .single()

    if (error || !doc) notFound()

    const isOwner = doc.owner_id === user.id

    const { data: shares } = isOwner
        ? await supabase
            .from('document_shares')
            .select('id, shared_with_email')
            .eq('document_id', id)
            .order('created_at', { ascending: true })
        : { data: [] }

    return (
        <DocumentEditor
            doc={doc}
            isOwner={isOwner}
            shares={shares ?? []}
        />
    )
}
