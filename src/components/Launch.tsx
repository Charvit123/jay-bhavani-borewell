import { useEffect, useRef, useState } from 'react'
import { motionOn } from '../lib/motion'
import { world } from '../world/handle'
import { Btn } from './Btn'

/**
 * The message folds into a capsule and launches. When that has played to its end, WhatsApp or the mail app opens.
 * The site cannot know whether the visitor pressed send there, so the text says what is left to do.
 */
export function Launch({ message, href, by, onClose }: { message: string; href: string; by: 'whatsapp' | 'email'; onClose: () => void }) {
  const [phase, setPhase] = useState<'fold' | 'fly' | 'ready'>('fold')
  const [opened, setOpened] = useState(false)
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
      }, fast ? 0 : 900),
      window.setTimeout(() => setPhase('ready'), fast ? 0 : 2600),
      window.setTimeout(() => {
        setOpened(true)
        if (by === 'email') { window.location.href = href; return }
        // Browsers allow a new tab for a few seconds after the tap. Safari allows only one second,
        // so phones then open the link in this tab, which hands over to the app.
        const win = window.open(href, '_blank')
        if (win) win.opener = null
        else if (window.matchMedia('(pointer: coarse)').matches) window.location.href = href
        else setBlocked(true)
      }, fast ? 0 : 3900),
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
        <p className="lead">{blocked ? `Your browser stopped ${app} from opening. Open it here, then press send.` : opened ? `It is waiting in ${app}. Press send there and it reaches us.` : `Opening ${app}. Press send there and it reaches us.`}</p>
        {opened ? <Btn href={href} icon={by === 'email' ? 'arrow' : 'whatsapp'}>{blocked ? `Open ${app}` : `Open ${app} again`}</Btn> : <i className="count" aria-hidden="true" />}
        <button type="button" className="text-btn" onClick={onClose}>Back to my message</button>
      </div>
    </dialog>
  )
}
