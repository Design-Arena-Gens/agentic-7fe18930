'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase-browser'
import { useRouter } from 'next/navigation'
import { FileText, Plus, ChevronRight, ChevronDown, Star, Trash2, LogOut, Search } from 'lucide-react'

type Page = {
  id: string
  title: string
  icon: string | null
  parent_id: string | null
  is_favorite: boolean
  is_archived: boolean
  position: number
}

export default function Sidebar({ currentPageId }: { currentPageId?: string }) {
  const [pages, setPages] = useState<Page[]>([])
  const [expandedPages, setExpandedPages] = useState<Set<string>>(new Set())
  const [searchQuery, setSearchQuery] = useState('')
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    loadPages()
    
    const channel = supabase
      .channel('pages-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'pages' }, () => {
        loadPages()
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  const loadPages = async () => {
    const { data, error } = await supabase
      .from('pages')
      .select('*')
      .eq('is_archived', false)
      .order('position', { ascending: true })

    if (data) {
      setPages(data)
    }
  }

  const createNewPage = async (parentId?: string) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data, error } = await supabase
      .from('pages')
      .insert({
        user_id: user.id,
        title: 'Untitled',
        parent_id: parentId || null,
      })
      .select()
      .single()

    if (data) {
      router.push(`/page/${data.id}`)
    }
  }

  const toggleFavorite = async (pageId: string, isFavorite: boolean) => {
    await supabase
      .from('pages')
      .update({ is_favorite: !isFavorite })
      .eq('id', pageId)
  }

  const archivePage = async (pageId: string) => {
    await supabase
      .from('pages')
      .update({ is_archived: true })
      .eq('id', pageId)
    
    if (pageId === currentPageId) {
      router.push('/')
    }
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  const toggleExpanded = (pageId: string) => {
    const newExpanded = new Set(expandedPages)
    if (newExpanded.has(pageId)) {
      newExpanded.delete(pageId)
    } else {
      newExpanded.add(pageId)
    }
    setExpandedPages(newExpanded)
  }

  const renderPage = (page: Page, level: number = 0) => {
    const childPages = pages.filter(p => p.parent_id === page.id)
    const hasChildren = childPages.length > 0
    const isExpanded = expandedPages.has(page.id)
    const isActive = page.id === currentPageId

    return (
      <div key={page.id}>
        <div
          className={`flex items-center gap-1 px-2 py-1 rounded-md cursor-pointer hover:bg-gray-100 group ${
            isActive ? 'bg-gray-100' : ''
          }`}
          style={{ paddingLeft: `${level * 12 + 8}px` }}
        >
          {hasChildren && (
            <button
              onClick={(e) => {
                e.stopPropagation()
                toggleExpanded(page.id)
              }}
              className="p-0.5 hover:bg-gray-200 rounded"
            >
              {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            </button>
          )}
          {!hasChildren && <div className="w-5" />}
          
          <div
            onClick={() => router.push(`/page/${page.id}`)}
            className="flex-1 flex items-center gap-2 min-w-0"
          >
            <span className="text-sm">{page.icon || '📄'}</span>
            <span className="text-sm truncate flex-1">{page.title}</span>
          </div>

          <div className="hidden group-hover:flex items-center gap-1">
            <button
              onClick={(e) => {
                e.stopPropagation()
                toggleFavorite(page.id, page.is_favorite)
              }}
              className="p-1 hover:bg-gray-200 rounded"
            >
              <Star size={14} className={page.is_favorite ? 'fill-yellow-400 text-yellow-400' : ''} />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation()
                createNewPage(page.id)
              }}
              className="p-1 hover:bg-gray-200 rounded"
            >
              <Plus size={14} />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation()
                archivePage(page.id)
              }}
              className="p-1 hover:bg-gray-200 rounded"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>
        {isExpanded && hasChildren && (
          <div>
            {childPages.map(child => renderPage(child, level + 1))}
          </div>
        )}
      </div>
    )
  }

  const topLevelPages = pages.filter(p => !p.parent_id)
  const favoritePages = pages.filter(p => p.is_favorite)
  const filteredPages = searchQuery
    ? pages.filter(p => p.title.toLowerCase().includes(searchQuery.toLowerCase()))
    : topLevelPages

  return (
    <div className="w-64 h-screen bg-gray-50 border-r border-gray-200 flex flex-col">
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center gap-2 mb-4">
          <h1 className="text-xl font-semibold">Notion Clone</h1>
        </div>
        
        <div className="relative">
          <Search size={16} className="absolute left-3 top-2.5 text-gray-400" />
          <input
            type="text"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        <button
          onClick={() => createNewPage()}
          className="w-full flex items-center gap-2 px-2 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-md mb-4"
        >
          <Plus size={16} />
          New Page
        </button>

        {favoritePages.length > 0 && (
          <div className="mb-4">
            <div className="text-xs font-semibold text-gray-500 px-2 mb-1">Favorites</div>
            {favoritePages.map(page => renderPage(page))}
          </div>
        )}

        <div className="text-xs font-semibold text-gray-500 px-2 mb-1">Pages</div>
        {filteredPages.map(page => renderPage(page))}
      </div>

      <div className="p-4 border-t border-gray-200">
        <button
          onClick={handleSignOut}
          className="w-full flex items-center gap-2 px-2 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-md"
        >
          <LogOut size={16} />
          Sign Out
        </button>
      </div>
    </div>
  )
}
