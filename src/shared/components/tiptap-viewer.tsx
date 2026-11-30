"use client"

import { EditorContent, useEditor } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"

const TiptapViewer = ({ content }: { content: string }) => {
  const editor = useEditor({
    extensions: [StarterKit],
    content,
    editable: false,
    immediatelyRender: false,
  })

  return (
    <div className="prose-shadcn prose max-w-none">
      <EditorContent editor={editor} />
    </div>
  )
}

export { TiptapViewer }
