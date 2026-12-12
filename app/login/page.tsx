'use client'

import { useState } from 'react'
import { createClient } from '@/utils/supabase/client'

const DEMO_USERS = [
    { name: 'Alice (Owner Demo)', email: 'alice@ajaia.test', password: 'Password123!' },
    { name: 'Bob (Collaborator Demo)', email: 'bob@ajaia.test', password: 'Password123!' },
]

export default function LoginPage() {
    const supabase = createClient()
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState<string | null>(null)
    const [loading, setLoading] = useState(false)

    const handleLogin = async (loginEmail: string, loginPassword: string) => {
        setLoading(true)
        setError(null)

        try {
            const { error } = await supabase.auth.signInWithPassword({
                email: loginEmail,
                password: loginPassword,
            })

            if (error) {
                setError(error.message)
                setLoading(false)
                return
            }

            // Full navigation ensures fresh Supabase session cookies are sent immediately
            window.location.href = '/'
        } catch (err: any) {
            setError(err?.message || 'Sign in failed')
            setLoading(false)
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
            <div className="w-full max-w-md space-y-6 rounded-2xl border bg-white p-8 shadow-sm">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Ajaia Docs</h1>
                    <p className="mt-1 text-sm text-gray-500">
                        Select a demo account below or sign in with credentials.
                    </p>
                </div>

                {/* 1-Click Demo Login */}
                <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                        Quick Demo Accounts
                    </p>
                    {DEMO_USERS.map((user) => (
                        <button
                            key={user.email}
                            type="button"
                            disabled={loading}
                            onClick={() => handleLogin(user.email, user.password)}
                            className="flex w-full items-center justify-between rounded-lg border border-blue-200 bg-blue-50/60 px-4 py-3 text-left text-sm transition hover:bg-blue-100 disabled:opacity-50"
                        >
                            <div>
                                <p className="font-semibold text-blue-950">{user.name}</p>
                                <p className="text-xs text-blue-700">{user.email}</p>
                            </div>
                            <span className="text-xs font-medium text-blue-600">
                                {loading ? 'Signing in...' : 'Sign in →'}
                            </span>
                        </button>
                    ))}
                </div>

                <div className="relative flex items-center py-1">
                    <div className="flex-grow border-t border-gray-200" />
                    <span className="mx-3 text-xs text-gray-400">or manual sign in</span>
                    <div className="flex-grow border-t border-gray-200" />
                </div>

                <form
                    onSubmit={(e) => {
                        e.preventDefault()
                        handleLogin(email, password)
                    }}
                    className="space-y-4"
                >
                    <input
                        type="email"
                        required
                        placeholder="Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full rounded-lg border px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none"
                    />
                    <input
                        type="password"
                        required
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full rounded-lg border px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none"
                    />
                    {error && <p className="text-xs text-red-600">{error}</p>}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-lg bg-gray-900 py-2.5 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
                    >
                        {loading ? 'Signing in...' : 'Sign In'}
                    </button>
                </form>
            </div>
        </div>
    )
}
