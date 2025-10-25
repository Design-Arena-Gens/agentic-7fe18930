'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase-browser'
import BlockEditor from './BlockEditor'
import { Smile, Image as ImageIcon, Plus } from 'lucide-react'

type Page = {
  id: string
  title: string
  icon: string | null
  cover_image: string | null
  user_id: string
}

type Block = {
  id: string
  page_id: string
  user_id: string
  type: string
  content: any
  position: number
  parent_block_id: string | null
}

export default function PageEditor({ pageId }: { pageId: string }) {
  const [page, setPage] = useState<Page | null>(null)
  const [blocks, setBlocks] = useState<Block[]>([])
  const [title, setTitle] = useState('')
  const [showIconPicker, setShowIconPicker] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    loadPage()
    loadBlocks()

    const pageChannel = supabase
      .channel(`page-${pageId}`)
      .on('postgres_changes', { 
        event: '*', 
        schema: 'public', 
        table: 'pages',
        filter: `id=eq.${pageId}`
      }, () => {
        loadPage()
      })
      .subscribe()

    const blocksChannel = supabase
      .channel(`blocks-${pageId}`)
      .on('postgres_changes', { 
        event: '*', 
        schema: 'public', 
        table: 'blocks',
        filter: `page_id=eq.${pageId}`
      }, () => {
        loadBlocks()
      })
      .subscribe()

    return () => {
      supabase.removeChannel(pageChannel)
      supabase.removeChannel(blocksChannel)
    }
  }, [pageId])

  const loadPage = async () => {
    const { data, error } = await supabase
      .from('pages')
      .select('*')
      .eq('id', pageId)
      .single()

    if (data) {
      setPage(data)
      setTitle(data.title)
    }
  }

  const loadBlocks = async () => {
    const { data, error } = await supabase
      .from('blocks')
      .select('*')
      .eq('page_id', pageId)
      .order('position', { ascending: true })

    if (data) {
      setBlocks(data)
    }
  }

  const updateTitle = async (newTitle: string) => {
    setTitle(newTitle)
    await supabase
      .from('pages')
      .update({ title: newTitle || 'Untitled' })
      .eq('id', pageId)
  }

  const updateIcon = async (icon: string) => {
    await supabase
      .from('pages')
      .update({ icon })
      .eq('id', pageId)
    setShowIconPicker(false)
  }

  const addBlock = async (position?: number) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const newPosition = position !== undefined ? position + 1 : blocks.length

    await supabase
      .from('blocks')
      .insert({
        page_id: pageId,
        user_id: user.id,
        type: 'paragraph',
        content: { html: '' },
        position: newPosition,
      })
  }

  const updateBlock = async (blockId: string, content: any, type: string) => {
    await supabase
      .from('blocks')
      .update({ content, type })
      .eq('id', blockId)
  }

  const deleteBlock = async (blockId: string) => {
    await supabase
      .from('blocks')
      .delete()
      .eq('id', blockId)
  }

  const commonEmojis = ['📄', '📝', '📋', '📌', '📍', '🎯', '💡', '🔥', '⭐', '✨', '🚀', '💻', '📱', '🎨', '🎭', '🎪', '🎬', '🎮', '🎯', '🎲']

  if (!page) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-gray-400">Loading...</div>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-4xl mx-auto px-24 py-12">
        {page.cover_image && (
          <div className="w-full h-48 mb-8 rounded-lg overflow-hidden bg-gray-100">
            <img src={page.cover_image} alt="Cover" className="w-full h-full object-cover" />
          </div>
        )}

        <div className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <div className="relative">
              <button
                onClick={() => setShowIconPicker(!showIconPicker)}
                className="text-6xl hover:bg-gray-100 rounded-lg p-2 transition-colors"
              >
                {page.icon || '📄'}
              </button>
              {showIconPicker && (
                <div className="absolute top-full left-0 mt-2 p-3 bg-white border border-gray-200 rounded-lg shadow-lg z-10 grid grid-cols-5 gap-2">
                  {commonEmojis.map(emoji => (
                    <button
                      key={emoji}
                      onClick={() => updateIcon(emoji)}
                      className="text-2xl hover:bg-gray-100 rounded p-2"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <input
            type="text"
            value={title}
            onChange={(e) => updateTitle(e.target.value)}
            placeholder="Untitled"
            className="w-full text-4xl font-bold border-none outline-none focus:outline-none placeholder-gray-300"
          />
        </div>

        <div className="space-y-1">
          {blocks.map((block) => (
            <BlockEditor
              key={block.id}
              block={block}
              pageId={pageId}
              onUpdate={updateBlock}
              onDelete={deleteBlock}
              onAddBelow={addBlock}
            />
          ))}
        </div>

        <button
          onClick={() => addBlock()}
          className="flex items-center gap-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 px-2 py-2 rounded-md mt-2 text-sm"
        >
          <Plus size={16} />
          Click to add a block
        </button>
      </div>
    </div>
  )
}
