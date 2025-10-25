'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase-browser'
import { useRouter } from 'next/navigation'
import Sidebar from '@/components/Sidebar'
import { FileText } from 'lucide-react'

export default function Home() {
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    checkAndRedirect()
  }, [])

  const checkAndRedirect = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    
    if (user) {
      const { data: pages } = await supabase
        .from('pages')
        .select('id')
        .eq('is_archived', false)
        .order('created_at', { ascending: false })
        .limit(1)

      if (pages && pages.length > 0) {
        router.push(`/page/${pages[0].id}`)
      } else {
        setLoading(false)
      }
    }
  }

  const createFirstPage = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data, error } = await supabase
      .from('pages')
      .insert({
        user_id: user.id,
        title: 'Getting Started',
      })
      .select()
      .single()

    if (data) {
      router.push(`/page/${data.id}`)
    }
  }

  if (loading) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-gray-400">Loading...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 flex items-center justify-center bg-white">
        <div className="text-center">
          <FileText size={64} className="mx-auto text-gray-300 mb-4" />
          <h2 className="text-2xl font-semibold text-gray-700 mb-2">Welcome to Notion Clone</h2>
          <p className="text-gray-500 mb-6">Create your first page to get started</p>
          <button
            onClick={createFirstPage}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Create a page
          </button>
        </div>
      </div>
    </div>
  )
}
