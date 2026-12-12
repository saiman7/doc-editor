import Link from 'next/link'
import { FileText, LayoutGrid } from 'lucide-react'
import { createClient } from '@/utils/supabase/server'
import { ImportFileButton } from '@/components/import-file-button'
import { NewDocumentButton } from '@/components/new-document-button'
import { UserMenu } from '@/components/user-menu'

export async function Navbar() {
    const supabase = await createClient()
    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) return null

    return (
        <nav className="sticky top-0 z-30 w-full border-b border-gray-200 bg-white">
            <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-6">
                {/* Left: Brand + Primary Nav */}
                <div className="flex items-center gap-6">
                    <Link
                        href="/"
                        className="flex items-center gap-2.5 text-base font-bold text-gray-900 transition hover:text-blue-600"
                    >
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm">
                            <FileText className="h-4 w-4" />
                        </div>
                        <span>Ajaia Docs</span>
                    </Link>

                    <Link
                        href="/"
                        className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm font-medium text-gray-600 transition hover:bg-gray-100 hover:text-gray-900"
                    >
                        <LayoutGrid className="h-4 w-4" />
                        Documents
                    </Link>
                </div>

                {/* Right: Import, New Document & Avatar Dropdown */}
                <div className="flex items-center gap-3">
                    <ImportFileButton />
                    <NewDocumentButton />

                    <div className="mx-1 h-5 w-px bg-gray-200" />

                    <UserMenu email={user.email ?? ''} />
                </div>
            </div>
        </nav>
    )
}
