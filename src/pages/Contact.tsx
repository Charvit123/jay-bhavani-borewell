import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Title } from '../components/Title'
import { Icon } from '../components/Icon'
import { WhatsAppIcon } from '../components/WhatsApp'
import { site, telLink } from '../config/site'
import { additional } from '../data/additional'
import { faqs } from '../data/company'
import { customers, depths, durations, grounds, holeCounts, NOT_SURE, operators, starts, states } from '../data/enquiryOptions'
import { machineName, machines, testSets } from '../data/machines'
import { services } from '../data/services'
import { enquiryMessage, mailLink, whatsappLink } from '../lib/enquiry'

const RENTAL = 'Rig or machine on rent'
const OTHER = 'Something else'

function Select({ label, value, onChange, options, children }: { label: string; value: string; onChange: (v: string) => void; options?: string[]; children?: ReactNode }) {
  return (
    <label>{label}
      <select value={value} onChange={(e) => onChange(e.target.value)}>{children ?? options?.map((o) => <option key={o}>{o}</option>)}</select>
    </label>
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

  const send = (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault()
    const by = ((ev.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null)?.value
    if (by === 'email') window.location.href = mailLink(site.email, `Enquiry: ${f.need}`, message)
    else window.open(whatsappLink(site.whatsapp, message), '_blank', 'noopener')
  }
  const copy = () =>
    navigator.clipboard.writeText(message).then(
      () => setCopied('Copied'),
      () => setCopied('Could not copy. Select the text and copy it.'),
    )

  return (
    <div className="contact">
      <form className="form" onSubmit={send}>
        {picked.names.length > 0 ? (
          <div className="picked"><b>You picked</b><ul>{picked.names.map((n) => <li key={n}>{n}</li>)}</ul><Link to={picked.rent ? '/rental' : '/services#additional'}>Change</Link></div>
        ) : (
        <Select label="What do you need?" value={f.need} onChange={set('need')}>
          <optgroup label="Main services">{services.map((s) => <option key={s.slug}>{s.name}</option>)}<option>{RENTAL}</option></optgroup>
          <optgroup label="Additional services">{additional.map((s) => <option key={s.slug}>{s.name}</option>)}</optgroup>
          <option>{OTHER}</option>
        </Select>
        )}
        {main && <Select label="Type of work" value={f.type} onChange={set('type')} options={[NOT_SURE, ...main.scope.map((s) => s.title)]} />}
        {rental ? (
          <>
            {!picked.rent && <Select label="Machine" value={f.machine} onChange={set('machine')} options={[NOT_SURE, ...machines.map((m) => m.name), ...testSets.map((t) => t.name)]} />}
            <div className="row">
              <Select label="Rent for" value={f.duration} onChange={set('duration')} options={durations} />
              <Select label="Operator" value={f.operator} onChange={set('operator')} options={operators} />
            </div>
          </>
        ) : (
          <div className="row">
            <Select label="Number of holes" value={f.count} onChange={set('count')} options={holeCounts} />
            <Select label="Depth" value={f.depth} onChange={set('depth')} options={depths} />
          </div>
        )}
        <div className="row">
          <Select label="Ground at the site" value={f.ground} onChange={set('ground')} options={grounds} />
          <Select label="When to start" value={f.start} onChange={set('start')} options={starts} />
        </div>
        <div className="row">
          <Select label="State" value={f.state} onChange={set('state')} options={states} />
          <label>City or village<input required value={f.city} onChange={(e) => set('city')(e.target.value)} /></label>
        </div>
        <Select label="You are a" value={f.customer} onChange={set('customer')} options={customers} />
        <div className="row">
          <label>Your name or company<input required value={f.name} onChange={(e) => set('name')(e.target.value)} autoComplete="name" /></label>
          <label>Phone, if different from WhatsApp<input type="tel" value={f.phone} onChange={(e) => set('phone')(e.target.value)} autoComplete="tel" /></label>
        </div>
        <label>Anything else<textarea rows={3} value={f.details} onChange={(e) => set('details')(e.target.value)} placeholder="Approach road, tender number, drawings you can share" /></label>
        <div className="actions">
          <button className="btn" value="whatsapp"><WhatsAppIcon />Chat on WhatsApp</button>
          <button className="btn line" value="email">Send by email</button>
        </div>
      </form>
      <aside>
        <h2>Your message</h2>
        <pre>{message}</pre>
        <div className="copy"><button type="button" className="btn line small" onClick={copy}>Copy message</button><span role="status">{copied}</span></div>
        <h2>Or talk to us</h2>
        <div className="ways">
          {site.phones.map((p) => <a key={p} href={telLink(p)}><Icon name="phone" /><span>{p}</span><b>Call</b></a>)}
          <a href={`mailto:${site.email}`}><Icon name="mail" /><span>{site.email}</span><b>Email</b></a>
        </div>
        <p>{site.address}</p>
      </aside>
    </div>
  )
}

export function Contact() {
  const [params] = useSearchParams()
  return (
    <>
      <Title>Enquiry</Title>
      <div className="wrap page-head">
        <h1>Tell us about your site</h1>
        <p className="lead">Pick what fits. “Not sure” is a fine answer. Your choices become a message that you send from your own WhatsApp or email.</p>
      </div>
      <div className="wrap"><EnquiryForm key={params.toString()} service={params.get('service')} pick={params.get('pick')} /></div>
      <section className="wrap sec split">
        <h2>Questions we hear often</h2>
        <div className="acc">{faqs.map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}</div>
      </section>
    </>
  )
}
