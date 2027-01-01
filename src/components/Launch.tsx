import { useEffect, useRef, useState } from 'react'
import { motionOn } from '../lib/motion'
import { world } from '../world/handle'
import { Btn } from './Btn'

/**
 * The message folds into a capsule and launches, then WhatsApp or the mail app opens.
 * The site cannot know whether the visitor pressed send there, so the text says what is left to do.
 */
export function Launch({ message, href, by, onClose }: { message: string; href: string; by: 'whatsapp' | 'email'; onClose: () => void }) {
  const [phase, setPhase] = useState<'fold' | 'fly' | 'ready'>('fold')
  const [blocked, setBlocked] = useState(false)
  const box = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = box.current
    dialog?.showModal()
    const fast = !motionOn()
    world.current?.show('capsule')
    const timers = [
      window.setTimeout(() => {
        setPhase('fly')
        world.current?.show('signal')
        world.current?.pulse(window.innerWidth / 2, window.innerHeight * 0.4, 1.6)
      }, fast ? 0 : 560),
      window.setTimeout(() => {
        // Opened within a second of the tap, or phones treat it as a pop-up
        if (by === 'email') window.location.href = href
        else {
          const win = window.open(href, '_blank')
          if (win) win.opener = null
          else setBlocked(true)
        }
      }, fast ? 0 : 900),
      window.setTimeout(() => setPhase('ready'), fast ? 0 : 1500),
    ]
    return () => {
      timers.forEach(clearTimeout)
      world.current?.show(null)
      dialog?.close()
    }
  }, [by, href])

  const app = by === 'email' ? 'your mail app' : 'WhatsApp'
  return (
    <dialog className={`launch ${phase}`} ref={box} onCancel={onClose} aria-labelledby="launch-title">
      <div className="packet" aria-hidden="true"><pre>{message}</pre></div>
      <div className="launch-text">
        <h2 id="launch-title">{blocked ? 'One more tap' : 'Your message is ready'}</h2>
        <p className="lead">{blocked ? `Your browser stopped ${app} from opening. Open it here, then press send.` : `It is waiting in ${app}. Press send there and it reaches us.`}</p>
        <Btn href={href} icon={by === 'email' ? 'arrow' : 'whatsapp'}>{blocked ? `Open ${app}` : `Open ${app} again`}</Btn>
        <button type="button" className="text-btn" onClick={onClose}>Back to my message</button>
      </div>
    </dialog>
  )
}
