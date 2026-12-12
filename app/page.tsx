import { Suspense } from 'react'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { FileText, Plus, Users, Trash2, LogOut } from 'lucide-react'
import { createClient } from '@/utils/supabase/server'
import { createDocument, deleteDocument } from '@/app/actions/documents'
import { ImportFileButton } from '@/components/import-file-button'

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-gray-500">Loading workspace...</div>}>
      <DashboardContent />
    </Suspense>
  )
}

async function DashboardContent() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: documents, error } = await supabase
    .from('documents')
    .select('id, title, owner_id, owner_email, updated_at')
    .order('updated_at', { ascending: false })

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="mx-auto max-w-3xl rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
          Error loading documents: {error.message}
        </div>
      </div>
    )
  }

  const myDocs = documents?.filter((d) => d.owner_id === user.id) ?? []
  const sharedDocs = documents?.filter((d) => d.owner_id !== user.id) ?? []

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-5xl space-y-10">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b pb-5">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Ajaia Docs</h1>
            <p className="text-sm text-gray-500">
              Signed in as <span className="font-medium text-gray-700">{user.email}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <ImportFileButton />

            <form
              action={async () => {
                'use server'
                await createDocument()
              }}
            >
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                <Plus className="h-4 w-4" />
                New Document
              </button>
            </form>

            <form
              action={async () => {
                'use server'
                const supabase = await createClient()
                await supabase.auth.signOut()
                redirect('/login')
              }}
            >
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                <LogOut className="h-4 w-4" />
                Switch User
              </button>
            </form>
          </div>
        </header>

        <section className="space-y-4">
          <div className="flex items-center gap-2 text-lg font-semibold text-gray-800">
            <FileText className="h-5 w-5 text-blue-600" />
            <h2>My Documents ({myDocs.length})</h2>
          </div>

          {myDocs.length === 0 ? (
            <div className="rounded-xl border border-dashed bg-white p-8 text-center text-sm text-gray-500">
              You don&apos;t have any documents yet. Click <strong>New Document</strong> or{' '}
              <strong>Import (.txt, .md)</strong> to get started.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {myDocs.map((doc) => (
                <div
                  key={doc.id}
                  className="flex flex-col justify-between rounded-xl border bg-white p-4 shadow-sm transition hover:border-blue-400"
                >
                  <Link href={`/doc/${doc.id}`} className="space-y-1">
                    <h3 className="line-clamp-1 font-semibold text-gray-900">{doc.title}</h3>
                    <p className="text-xs text-gray-400">
                      Updated {new Date(doc.updated_at).toLocaleString()}
                    </p>
                  </Link>

                  <div className="mt-4 flex items-center justify-between border-t pt-2.5">
                    <span className="rounded bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700">
                      Owner
                    </span>

                    <form
                      action={async () => {
                        'use server'
                        await deleteDocument(doc.id)
                      }}
                    >
                      <button
                        type="submit"
                        title="Delete document"
                        className="rounded p-1 text-gray-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </form>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-4">
          <div className="flex items-center gap-2 text-lg font-semibold text-gray-800">
            <Users className="h-5 w-5 text-emerald-600" />
            <h2>Shared with Me ({sharedDocs.length})</h2>
          </div>

          {sharedDocs.length === 0 ? (
            <div className="rounded-xl border border-dashed bg-white p-8 text-center text-sm text-gray-500">
              No documents have been shared with <strong>{user.email}</strong> yet.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {sharedDocs.map((doc) => (
                <Link
                  key={doc.id}
                  href={`/doc/${doc.id}`}
                  className="flex flex-col justify-between rounded-xl border bg-white p-4 shadow-sm transition hover:border-emerald-400"
                >
                  <div className="space-y-1">
                    <h3 className="line-clamp-1 font-semibold text-gray-900">{doc.title}</h3>
                    <p className="text-xs text-gray-500">Shared by {doc.owner_email}</p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t pt-2.5">
                    <span className="rounded bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
                      Shared
                    </span>
                    <span className="text-xs text-gray-400">
                      {new Date(doc.updated_at).toLocaleDateString()}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
