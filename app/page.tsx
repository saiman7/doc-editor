import { Suspense } from 'react'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import {
  FileText,
  Plus,
  Users,
  Trash2,
  LogOut,
  Clock,
  ArrowRight,
  LayoutGrid,
  ChevronDown,
} from 'lucide-react'
import { createClient } from '@/utils/supabase/server'
import { PageLoader } from '@/components/loading'
import { deleteDocument } from '@/app/actions/documents'

export default function DashboardPage() {
  return (
    <Suspense fallback={<PageLoader message="Loading workspace..." />}>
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
      <div className="min-h-screen bg-white p-8">
        <div className="mx-auto max-w-4xl rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
          Error loading documents: {error.message}
        </div>
      </div>
    )
  }

  const myDocs = documents?.filter((d) => d.owner_id === user.id) ?? []
  const sharedDocs = documents?.filter((d) => d.owner_id !== user.id) ?? []

  return (
    <div className="min-h-screen bg-white text-gray-900">

      {/* Main Content */}
      <main className="mx-auto max-w-7xl space-y-10 px-6 py-8">
        {/* Page Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">Workspace</h1>
            <p className="mt-1 text-sm text-gray-500">
              Manage your documents and review files shared by teammates.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-medium">
            <span className="rounded-md border border-gray-200 bg-white px-2.5 py-1 text-gray-700">
              {myDocs.length} Owned
            </span>
            <span className="rounded-md border border-gray-200 bg-white px-2.5 py-1 text-gray-700">
              {sharedDocs.length} Shared
            </span>
          </div>
        </div>

        {/* My Documents Table Section */}
        <section className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-gray-500 uppercase">
            <FileText className="h-4 w-4 text-blue-600" />
            <h2>My Documents</h2>
          </div>

          {myDocs.length === 0 ? (
            <div className="rounded-xl border border-dashed border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
              You don&apos;t have any documents yet. Click <strong>New Document</strong> or{' '}
              <strong>Import (.txt, .md)</strong> to get started.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-200 text-[11px] font-semibold tracking-wider text-gray-500 uppercase">
                    <th className="px-6 py-3.5">Document Title</th>
                    <th className="px-6 py-3.5">Access</th>
                    <th className="px-6 py-3.5">Last Updated</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {myDocs.map((doc) => (
                    <tr key={doc.id} className="transition-colors hover:bg-gray-50/70">
                      <td className="px-6 py-4">
                        <Link
                          href={`/doc/${doc.id}`}
                          className="inline-flex items-center gap-3 font-medium text-gray-900 hover:text-blue-600"
                        >
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 bg-white text-blue-600">
                            <FileText className="h-4 w-4" />
                          </div>
                          <span>{doc.title}</span>
                        </Link>
                      </td>

                      <td className="px-6 py-4">
                        <span className="inline-flex items-center rounded-md border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
                          Owner
                        </span>
                      </td>

                      <td className="px-6 py-4 text-xs text-gray-500">
                        <div className="inline-flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5 text-gray-400" />
                          <span>
                            {new Date(doc.updated_at).toLocaleString('en-US', {
                              month: 'short',
                              day: '2-digit',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex items-center justify-end gap-3">
                          <Link
                            href={`/doc/${doc.id}`}
                            className="inline-flex items-center gap-1 text-xs font-medium text-gray-600 hover:text-blue-600"
                          >
                            <span>Open</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>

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
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Shared With Me Table Section */}
        <section className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-gray-500 uppercase">
            <Users className="h-4 w-4 text-emerald-600" />
            <h2>Shared With Me</h2>
          </div>

          {sharedDocs.length === 0 ? (<div className="rounded-xl border border-dashed border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
            No documents have been shared with <strong>{user.email}</strong> yet.
          </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-200 text-[11px] font-semibold tracking-wider text-gray-500 uppercase">
                    <th className="px-6 py-3.5">Document Title</th>
                    <th className="px-6 py-3.5">Shared By</th>
                    <th className="px-6 py-3.5">Access</th>
                    <th className="px-6 py-3.5">Last Updated</th>
                    <th className="px-6 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {sharedDocs.map((doc) => (
                    <tr key={doc.id} className="transition-colors hover:bg-gray-50/70">
                      <td className="px-6 py-4">
                        <Link
                          href={`/doc/${doc.id}`}
                          className="inline-flex items-center gap-3 font-medium text-gray-900 hover:text-emerald-600"
                        >
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 bg-white text-emerald-600">
                            <FileText className="h-4 w-4" />
                          </div>
                          <span>{doc.title}</span>
                        </Link>
                      </td>

                      <td className="px-6 py-4 text-xs text-gray-600">{doc.owner_email}</td>

                      <td className="px-6 py-4">
                        <span className="inline-flex items-center rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                          Shared
                        </span>
                      </td>

                      <td className="px-6 py-4 text-xs text-gray-500">
                        <div className="inline-flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5 text-gray-400" />
                          <span>
                            {new Date(doc.updated_at).toLocaleString('en-US', {
                              month: 'short',
                              day: '2-digit',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-right">
                        <Link
                          href={`/doc/${doc.id}`}
                          className="inline-flex items-center gap-1 text-xs font-medium text-gray-600 hover:text-emerald-600"
                        >
                          <span>Open</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}
