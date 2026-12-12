'use client'

import { useEffect, useRef, useState } from 'react'
import { User, LogOut, ChevronDown } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'

export function UserMenu({ email }: { email: string }) {
    const [open, setOpen] = useState(false)
    const [signingOut, setSigningOut] = useState(false)
    const menuRef = useRef<HTMLDivElement>(null)
    const supabase = createClient()

    const initial = email.charAt(0).toUpperCase()

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
                setOpen(false)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    const handleSwitchUser = async () => {
        setSigningOut(true)
        await supabase.auth.signOut()
        window.location.href = '/login'
    }

    return (
        <div className="relative" ref={menuRef}>
            <button
                type="button"
                onClick={() => setOpen((prev) => !prev)}
                className="flex items-center gap-2 rounded-full border border-gray-200 bg-white py-1 pl-1.5 pr-2.5 text-sm transition hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                aria-expanded={open}
                aria-haspopup="true"
            >
                {/* Person Avatar */}
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-xs font-semibold text-white">
                    {initial || <User className="h-4 w-4" />}
                </div>
                <span className="hidden max-w-[160px] truncate text-xs font-medium text-gray-700 sm:inline">
                    {email}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-gray-400" />
            </button>

            {/* Dropdown Menu */}
            {open && (
                <div className="absolute right-0 mt-2 w-60 origin-top-right rounded-xl border border-gray-200 bg-white py-1.5 shadow-lg z-40">
                    <div className="flex items-center gap-2.5 border-b border-gray-100 px-3.5 py-2.5">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                            <User className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                            <p className="text-xs font-medium text-gray-500">Signed in as</p>
                            <p className="truncate text-xs font-semibold text-gray-900">{email}</p>
                        </div>
                    </div>

                    <div className="p-1">
                        <button
                            type="button"
                            disabled={signingOut}
                            onClick={handleSwitchUser}
                            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-gray-700 transition hover:bg-gray-100 hover:text-gray-900 disabled:opacity-50"
                        >
                            <LogOut className="h-3.5 w-3.5 text-gray-500" />
                            {signingOut ? 'Switching user...' : 'Switch User / Sign Out'}
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}
