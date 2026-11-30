import { useEffect, useState } from 'react'
import './Toast.css'

export default function Toast({ message }) {
  const [text, setText] = useState('')

  // Conserva el texto mientras el aviso se desvanece
  useEffect(() => {
    if (message) setText(message)
  }, [message])

  return (
    <div className={`toast ${message ? 'toast--on' : ''}`} role="status" aria-live="polite">
      {text}
    </div>
  )
}