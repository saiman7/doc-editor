import { Loader2 } from 'lucide-react'

export function PageLoader({ message = 'Loading...' }: { message?: string }) {
    return (
        <div className="min-h-screen bg-white text-gray-900">
            <div className="mx-auto flex max-w-7xl items-center gap-2.5 px-6 py-8 text-sm text-gray-500">
                <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                <span>{message}</span>
            </div>
        </div>
    )
}
