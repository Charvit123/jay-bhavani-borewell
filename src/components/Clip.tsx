import { useEffect, useRef, useState } from 'react'
import { asset } from '../config/site'
import type { Clip as Name } from '../data/services'
import { toggleMotion, useMotion } from '../lib/motion'

const phone = () => window.matchMedia('(max-width: 760px) and (orientation: portrait)').matches

/** Looping 3D scene. Loads near the viewport and pauses off screen. The hero has its own tall version for phones. */
export function Clip({ name, label, eager = false }: { name: Name; label: string; eager?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null)
  const motion = useMotion()
  const [file] = useState(() => (name === 'hero' && phone() ? 'hero-tall' : name))

  useEffect(() => {
    const v = ref.current
    if (!v) return
    if (!motion) {
      v.pause()
      return
    }
    const io = new IntersectionObserver(
      ([e]) => {
        // Autoplay can be refused, for example in low power mode. The still image then stays.
        if (e.isIntersecting) v.play().catch(() => {})
        else v.pause()
      },
      { rootMargin: '120px' },
    )
    io.observe(v)
    return () => io.disconnect()
  }, [motion])

  return (
    <div className={`clip clip-${name}${motion ? '' : ' still'}`}>
      <video ref={ref} src={asset(`/video/${file}.mp4`)} poster={asset(`/video/${file}.jpg`)} preload={eager ? 'auto' : 'none'} muted loop playsInline aria-label={label} />
      {eager && <MotionButton className="clip-btn" />}
    </div>
  )
}

export function MotionButton({ className, text = false }: { className: string; text?: boolean }) {
  const motion = useMotion()
  const label = motion ? 'Pause animations' : 'Play animations'
  return (
    <button type="button" className={className} aria-label={text ? undefined : label} onClick={toggleMotion}>
      <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true" fill="currentColor">
        {motion ? <path d="M5 4h3.5v12H5zM11.5 4H15v12h-3.5z" /> : <path d="M6 3.5v13l10-6.5z" />}
      </svg>
      {text && label}
    </button>
  )
}
