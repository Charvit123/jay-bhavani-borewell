import { useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Title } from '../components/Title'
import { Icon } from '../components/Icon'
import { Btn } from '../components/Btn'
import { Kinetic } from '../components/Kinetic'
import { Launch } from '../components/Launch'
import { site, telLink } from '../config/site'
import { additional } from '../data/additional'
import { faqs } from '../data/company'
import { customers, depths, durations, grounds, holeCounts, NOT_SURE, operators, starts, states } from '../data/enquiryOptions'
import { machineName, machines, testSets } from '../data/machines'
import { services } from '../data/services'
import { motionOn } from '../lib/motion'
import { world } from '../world/handle'
import { enquiryMessage, mailLink, whatsappLink } from '../lib/enquiry'

const RENTAL = 'Rig or machine on rent'
const OTHER = 'Something else'
const stages = ['The job', 'The site', 'You']

function Select({ label, value, onChange, options, children }: { label: string; value: string; onChange: (v: string) => void; options?: string[]; children?: ReactNode }) {
  return (
    <label>{label}
      <select value={value} onChange={(e) => onChange(e.target.value)}>{children ?? options?.map((o) => <option key={o}>{o}</option>)}</select>
    </label>
  )
}

/** Every answer in view, for lists short enough to show. */
function Chips({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: string[] }) {
  return (
    <fieldset className="chips">
      <legend>{label}</legend>
      {options.map((o) => <label key={o}><input type="radio" name={label} checked={o === value} onChange={() => onChange(o)} /><span>{o}</span></label>)}
    </fieldset>
  )
}

/** Names of what was picked on the Services or Rental page. Unknown slugs are dropped. */
function pickedNames(pick: string | null) {
  const slugs = pick?.split(',') ?? []
  const rent = slugs.map(machineName).filter((n) => n !== undefined)
  const jobs = additional.filter((a) => slugs.includes(a.slug)).map((a) => a.name)
  return { names: [...jobs, ...rent], rent: rent.length > 0 }
}

function EnquiryForm({ service, pick }: { service: string | null; pick: string | null }) {
  const picked = pickedNames(pick)
  const first = picked.names.length ? (picked.rent ? RENTAL : picked.names.join(', ')) : ([...services, ...additional].find((s) => s.slug === service)?.name ?? services[0].name)
  const [f, setF] = useState({
    need: first, type: NOT_SURE, machine: picked.rent ? picked.names.join(', ') : NOT_SURE, duration: NOT_SURE, operator: operators[0],
    count: NOT_SURE, depth: NOT_SURE, ground: NOT_SURE, state: 'Gujarat', city: '', start: starts[0], customer: customers[0], name: '', phone: '', details: '',
  })
  const [copied, setCopied] = useState('')
  const [step, setStep] = useState(0)
  const [wrong, setWrong] = useState('')
  const [sending, setSending] = useState<{ by: 'whatsapp' | 'email'; href: string } | null>(null)
  const top = useRef<HTMLDivElement>(null)
  const set = (k: keyof typeof f) => (v: string) => {
    setF({ ...f, [k]: v, ...(k === 'need' ? { type: NOT_SURE } : {}) })
    setCopied('')
  }
  const main = services.find((s) => s.name === f.need)
  const rental = f.need === RENTAL

  const message = enquiryMessage([
    ['Enquiry', f.need],
    ...((main ? [['Type of work', f.type]] : []) as [string, string][]),
    ...((rental
      ? [['Machine', f.machine], ['Rent for', f.duration], ['Operator', f.operator]]
      : [['Number of holes', f.count], ['Depth', f.depth]]) as [string, string][]),
    ['Ground', f.ground],
    ['Site', [f.city.trim(), f.state].filter(Boolean).join(', ')],
    ['Start', f.start],
    ['Customer', f.customer],
    ['Name', f.name],
    ['Phone', f.phone],
    ['Details', f.details],
  ])

  const go = (to: number) => {
    setWrong('')
    setStep(to)
    top.current?.scrollIntoView({ block: 'start', behavior: motionOn() ? 'smooth' : 'auto' })
  }
  const submit = (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault()
    const missing = step === 1 && !f.city.trim() ? 'city' : step === 2 && !f.name.trim() ? 'name' : ''
    if (missing) {
      setWrong(missing)
      world.current?.alarm()
      navigator.vibrate?.([20, 40, 20])
      document.getElementById(missing)?.focus()
      return
    }
    if (step < 2) return go(step + 1)
    const by = ((ev.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null)?.value === 'email' ? 'email' : 'whatsapp'
    setSending({ by, href: by === 'email' ? mailLink(site.email, `Enquiry: ${f.need}`, message) : whatsappLink(site.whatsapp, message) })
  }
  const copy = () =>
    navigator.clipboard.writeText(message).then(
      () => setCopied('Copied'),
      () => setCopied('Could not copy. Select the text and copy it.'),
    )

  const text = (id: 'city' | 'name', label: string, hint: string, complete?: string) => (
    <label className={wrong === id ? 'wrong' : undefined}>{label}
      <input id={id} value={f[id]} onChange={(e) => { set(id)(e.target.value); setWrong('') }} autoComplete={complete} aria-invalid={wrong === id} aria-describedby={wrong === id ? `${id}-hint` : undefined} />
      {wrong === id && <span className="hint" id={`${id}-hint`} role="alert">{hint}</span>}
    </label>
  )

  return (
    <div className="contact" ref={top}>
      <form className="form panel" onSubmit={submit} noValidate>
        <ol className="stages">{stages.map((n, i) => <li key={n} className={i < step ? 'done' : undefined} aria-current={i === step ? 'step' : undefined}><button type="button" disabled={i > step} onClick={() => go(i)}>{n}</button></li>)}</ol>
        <div className="stage" key={step}>
          {step === 0 && (
            <>
              {picked.names.length > 0 ? (
                <div className="picked"><b>You picked</b><ul>{picked.names.map((n) => <li key={n}>{n}</li>)}</ul><Link to={picked.rent ? '/rental' : '/services#additional'}>Change</Link></div>
              ) : (
                <Select label="What do you need?" value={f.need} onChange={set('need')}>
                  <optgroup label="Main services">{services.map((s) => <option key={s.slug}>{s.name}</option>)}<option>{RENTAL}</option></optgroup>
                  <optgroup label="Additional services">{additional.map((s) => <option key={s.slug}>{s.name}</option>)}</optgroup>
                  <option>{OTHER}</option>
                </Select>
              )}
              {main && <Chips label="Type of work" value={f.type} onChange={set('type')} options={[NOT_SURE, ...main.scope.map((s) => s.title)]} />}
              {rental ? (
                <>
                  {!picked.rent && <Select label="Machine" value={f.machine} onChange={set('machine')} options={[NOT_SURE, ...machines.map((m) => m.name), ...testSets.map((t) => t.name)]} />}
                  <Chips label="Rent for" value={f.duration} onChange={set('duration')} options={durations} />
                  <Chips label="Operator" value={f.operator} onChange={set('operator')} options={operators} />
                </>
              ) : (
                <>
                  <Chips label="Number of holes" value={f.count} onChange={set('count')} options={holeCounts} />
                  <Chips label="Depth" value={f.depth} onChange={set('depth')} options={depths} />
                </>
              )}
            </>
          )}
          {step === 1 && (
            <>
              <Select label="State" value={f.state} onChange={set('state')} options={states} />
              {text('city', 'City or village', 'Tell us the nearest city or village, so we know the ground.')}
              <Chips label="Ground at the site" value={f.ground} onChange={set('ground')} options={grounds} />
              <Chips label="When to start" value={f.start} onChange={set('start')} options={starts} />
            </>
          )}
          {step === 2 && (
            <>
              {text('name', 'Your name or company', 'Tell us who to ask for when we call back.', 'name')}
              <Select label="You are a" value={f.customer} onChange={set('customer')} options={customers} />
              <label>Phone, if different from WhatsApp<input type="tel" value={f.phone} onChange={(e) => set('phone')(e.target.value)} autoComplete="tel" /></label>
              <label>Anything else<textarea rows={3} value={f.details} onChange={(e) => set('details')(e.target.value)} placeholder="Approach road, tender number, drawings you can share" /></label>
            </>
          )}
        </div>
        <div className="actions">
          {step < 2 ? <Btn type="submit">{step === 0 ? 'Next: the site' : 'Next: about you'}</Btn> : <Btn type="submit" value="whatsapp" icon="whatsapp">Chat on WhatsApp</Btn>}
          {step === 2 && <button className="plain" value="email">Send by email</button>}
          {step > 0 && <button type="button" className="text-btn" onClick={() => go(step - 1)}>Back</button>}
        </div>
      </form>
      <aside>
        <h2>Your message</h2>
        <pre className="live-msg">{message.split('\n').map((l) => <span key={l}>{l}{'\n'}</span>)}</pre>
        <div className="copy"><button type="button" className="plain" onClick={copy}>{copied ? <><Icon name="check" />{copied}</> : 'Copy message'}</button><span className="sr" role="status">{copied}</span></div>
        <h2>Or talk to us</h2>
        <div className="ways">
          {site.phones.map((p) => <a key={p.number} href={telLink(p.number)}><Icon name="phone" /><span><strong>{p.name}</strong>{p.number}</span><b>Call</b></a>)}
          <a href={`mailto:${site.email}`}><Icon name="mail" /><span><strong>Email</strong>{site.email.split('@')[0]}<wbr />@{site.email.split('@')[1]}</span><b>Write</b></a>
        </div>
        <p>{site.address}</p>
      </aside>
      {sending && <Launch message={message} {...sending} onClose={() => setSending(null)} />}
    </div>
  )
}

export function Contact() {
  const [params] = useSearchParams()
  return (
    <>
      <Title>Enquiry</Title>
      <header className="wrap hero page short" data-beat="dust">
        <div className="hero-in">
          <Kinetic as="h1">Tell us about your site</Kinetic>
          <p className="lead">Pick what fits. “Not sure” is a fine answer. Your choices become a message that you send from your own WhatsApp or email.</p>
        </div>
      </header>
      <div className="wrap"><EnquiryForm key={params.toString()} service={params.get('service')} pick={params.get('pick')} /></div>
      <section className="wrap sec">
        <Kinetic>Questions we hear often</Kinetic>
        <div className="acc">{faqs.map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}</div>
      </section>
    </>
  )
}
