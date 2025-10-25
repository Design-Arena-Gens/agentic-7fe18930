'use client'

import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase-browser'
import { 
  Bold, Italic, List, ListOrdered, Code, Quote, 
  Heading1, Heading2, Heading3, Type, GripVertical,
  Plus, Trash2
} from 'lucide-react'

type Block = {
  id: string
  page_id: string
  user_id: string
  type: string
  content: any
  position: number
  parent_block_id: string | null
}

export default function BlockEditor({ 
  block, 
  pageId, 
  onUpdate, 
  onDelete,
  onAddBelow 
}: { 
  block: Block
  pageId: string
  onUpdate: (blockId: string, content: any, type: string) => void
  onDelete: (blockId: string) => void
  onAddBelow: (position: number) => void
}) {
  const [showMenu, setShowMenu] = useState(false)
  const [isHovered, setIsHovered] = useState(false)

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3],
        },
      }),
      Placeholder.configure({
        placeholder: "Type '/' for commands, or start writing...",
      }),
    ],
    content: block.content.html || '',
    onUpdate: ({ editor }) => {
      const html = editor.getHTML()
      onUpdate(block.id, { html }, block.type)
    },
    editorProps: {
      attributes: {
        class: 'prose prose-sm max-w-none focus:outline-none min-h-[24px]',
      },
    },
  })

  useEffect(() => {
    if (editor && block.content.html !== editor.getHTML()) {
      editor.commands.setContent(block.content.html || '')
    }
  }, [block.content.html])

  if (!editor) {
    return null
  }

  const setBlockType = (type: string) => {
    switch (type) {
      case 'heading1':
        editor.chain().focus().setHeading({ level: 1 }).run()
        break
      case 'heading2':
        editor.chain().focus().setHeading({ level: 2 }).run()
        break
      case 'heading3':
        editor.chain().focus().setHeading({ level: 3 }).run()
        break
      case 'bulletList':
        editor.chain().focus().toggleBulletList().run()
        break
      case 'orderedList':
        editor.chain().focus().toggleOrderedList().run()
        break
      case 'blockquote':
        editor.chain().focus().toggleBlockquote().run()
        break
      case 'code':
        editor.chain().focus().toggleCodeBlock().run()
        break
      default:
        editor.chain().focus().setParagraph().run()
    }
    setShowMenu(false)
  }

  return (
    <div
      className="group relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="flex items-start gap-2">
        <div className={`flex items-center gap-1 transition-opacity ${isHovered ? 'opacity-100' : 'opacity-0'}`}>
          <button
            className="p-1 hover:bg-gray-100 rounded cursor-grab"
            onMouseDown={(e) => e.preventDefault()}
          >
            <GripVertical size={16} className="text-gray-400" />
          </button>
          <button
            onClick={() => onAddBelow(block.position)}
            className="p-1 hover:bg-gray-100 rounded"
          >
            <Plus size={16} className="text-gray-400" />
          </button>
        </div>

        <div className="flex-1 min-w-0">
          <EditorContent editor={editor} />
        </div>

        {isHovered && (
          <div className="flex items-center gap-1">
            <div className="flex items-center gap-0.5 bg-white border border-gray-200 rounded-md shadow-sm p-0.5">
              <button
                onClick={() => editor.chain().focus().toggleBold().run()}
                className={`p-1 hover:bg-gray-100 rounded ${editor.isActive('bold') ? 'bg-gray-100' : ''}`}
                title="Bold"
              >
                <Bold size={14} />
              </button>
              <button
                onClick={() => editor.chain().focus().toggleItalic().run()}
                className={`p-1 hover:bg-gray-100 rounded ${editor.isActive('italic') ? 'bg-gray-100' : ''}`}
                title="Italic"
              >
                <Italic size={14} />
              </button>
              <button
                onClick={() => editor.chain().focus().toggleCode().run()}
                className={`p-1 hover:bg-gray-100 rounded ${editor.isActive('code') ? 'bg-gray-100' : ''}`}
                title="Code"
              >
                <Code size={14} />
              </button>
              <div className="w-px h-4 bg-gray-200 mx-0.5" />
              <button
                onClick={() => setBlockType('heading1')}
                className={`p-1 hover:bg-gray-100 rounded ${editor.isActive('heading', { level: 1 }) ? 'bg-gray-100' : ''}`}
                title="Heading 1"
              >
                <Heading1 size={14} />
              </button>
              <button
                onClick={() => setBlockType('heading2')}
                className={`p-1 hover:bg-gray-100 rounded ${editor.isActive('heading', { level: 2 }) ? 'bg-gray-100' : ''}`}
                title="Heading 2"
              >
                <Heading2 size={14} />
              </button>
              <button
                onClick={() => setBlockType('heading3')}
                className={`p-1 hover:bg-gray-100 rounded ${editor.isActive('heading', { level: 3 }) ? 'bg-gray-100' : ''}`}
                title="Heading 3"
              >
                <Heading3 size={14} />
              </button>
              <div className="w-px h-4 bg-gray-200 mx-0.5" />
              <button
                onClick={() => setBlockType('bulletList')}
                className={`p-1 hover:bg-gray-100 rounded ${editor.isActive('bulletList') ? 'bg-gray-100' : ''}`}
                title="Bullet List"
              >
                <List size={14} />
              </button>
              <button
                onClick={() => setBlockType('orderedList')}
                className={`p-1 hover:bg-gray-100 rounded ${editor.isActive('orderedList') ? 'bg-gray-100' : ''}`}
                title="Numbered List"
              >
                <ListOrdered size={14} />
              </button>
              <button
                onClick={() => setBlockType('blockquote')}
                className={`p-1 hover:bg-gray-100 rounded ${editor.isActive('blockquote') ? 'bg-gray-100' : ''}`}
                title="Quote"
              >
                <Quote size={14} />
              </button>
            </div>
            <button
              onClick={() => onDelete(block.id)}
              className="p-1 hover:bg-gray-100 rounded"
              title="Delete"
            >
              <Trash2 size={14} className="text-gray-400" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
