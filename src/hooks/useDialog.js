import { useEffect, useRef } from 'react'

const FOCUSABLE =
  'button:not(:disabled), input:not(:disabled), a[href], [tabindex]:not([tabindex="-1"])'

// Maneja un modal: Esc cierra, Tab queda dentro, el fondo no scrollea
// y al cerrar el foco vuelve al botón que lo abrió.
export default function useDialog(ref, onClose, locked = false) {
  const closeRef = useRef(onClose)
  const lockedRef = useRef(locked)

  useEffect(() => {
    closeRef.current = onClose
    lockedRef.current = locked
  })

  useEffect(() => {
    const opener = document.activeElement
    const dialog = ref.current
    if (dialog && !dialog.contains(document.activeElement)) dialog.focus()

    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKey = (e) => {
      if (e.key === 'Escape' && !lockedRef.current) {
        closeRef.current()
        return
      }
      if (e.key !== 'Tab' || !dialog) return

      const nodes = dialog.querySelectorAll(FOCUSABLE)
      if (!nodes.length) return
      const first = nodes[0]
      const last = nodes[nodes.length - 1]
      const active = document.activeElement

      if (e.shiftKey && (active === first || active === dialog)) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && active === last) {
        e.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
      opener?.focus?.()
    }
  }, [ref])
}