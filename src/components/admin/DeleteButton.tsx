'use client'

import { Trash2 } from 'lucide-react'

interface Props {
  action: (formData: FormData) => Promise<void>
  id: string
  confirmMessage?: string
}

export default function DeleteButton({ action, id, confirmMessage = 'Yakin ingin menghapus data ini?' }: Props) {
  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        className="p-2 glass rounded-lg text-slate-400 hover:text-red-400 hover:border-red-500/30 transition-colors"
        aria-label="Hapus"
        onClick={(e) => {
          if (!confirm(confirmMessage)) e.preventDefault()
        }}
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </form>
  )
}
