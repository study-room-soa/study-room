import { ChevronDown, LogOut } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../auth/context.js'

function initials(name = '') {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')
}

export default function UserMenu() {
  const { user, signOut } = useAuth()
  const [open, setOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    if (!open) return

    function handlePointerDown(event) {
      if (!menuRef.current?.contains(event.target)) setOpen(false)
    }
    function handleKeyDown(event) {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Uporabniški meni"
        className="flex items-center gap-2 rounded-full p-1 pr-2 transition-colors hover:bg-paper/10 focus-visible:outline-2 focus-visible:outline-bone"
      >
        <span className="grid size-10 place-items-center rounded-full bg-moss text-sm font-bold text-paper ring-2 ring-bone/30">
          {initials(user.name)}
        </span>
        <ChevronDown
          className={`size-4 text-bone/80 transition-transform ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-20 mt-2 w-60 overflow-hidden rounded-2xl border border-tan/60 bg-paper text-noir"
        >
          <div className="border-b border-tan/60 bg-bone/40 px-4 py-3">
            <p className="text-xs text-noir/60">Prijavljeni kot</p>
            <p className="truncate text-sm font-bold text-noir">{user.name}</p>
          </div>
          <button
            type="button"
            role="menuitem"
            onClick={signOut}
            className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm font-semibold text-kombu transition-colors hover:bg-moss/15 focus-visible:bg-moss/15 focus-visible:outline-none"
          >
            <LogOut className="size-4" aria-hidden="true" />
            Odjava
          </button>
        </div>
      )}
    </div>
  )
}
