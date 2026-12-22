import { useState } from 'react'
import { ImageReveal } from './ImageReveal.jsx'
import { Reveal } from './Reveal.jsx'

const INITIAL_ERRORS = { name: '', email: '', message: '' }

export function ContactSection() {
  const [errors, setErrors] = useState(INITIAL_ERRORS)
  const [status, setStatus] = useState('')

  const clearFieldError = (event) => {
    const field = event.target.name
    if (!field) return
    setErrors((current) => ({ ...current, [field]: '' }))
    setStatus('')
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const form = event.currentTarget
    const name = form.elements.namedItem('name')
    const email = form.elements.namedItem('email')
    const message = form.elements.namedItem('message')
    const nextErrors = { ...INITIAL_ERRORS }

    if (!name.value.trim()) nextErrors.name = 'Please enter your name.'
    if (!email.value.trim()) nextErrors.email = 'Please enter your email address.'
    else if (!email.validity.valid) nextErrors.email = 'Enter a valid email address.'
    if (message.value.trim().length < 24) {
      nextErrors.message = 'Please add a little more detail (at least 24 characters).'
    }

    setErrors(nextErrors)
    if (Object.values(nextErrors).some(Boolean)) {
      setStatus('Please review the highlighted fields.')
      form.elements.namedItem(Object.keys(nextErrors).find((field) => nextErrors[field])).focus()
      return
    }

    setStatus('This form is not connected to a delivery service. No message was sent.')
  }

  return (
    <section className="contact-section" id="contact" data-site-section aria-labelledby="contact-title">
      <div className="contact-section__intro">
        <Reveal>
          <p className="editorial-index"><span>03 / Begin a conversation</span><span>Madrid — Lisboa</span></p>
          <h2 id="contact-title">Make room<br /><em>for a first note.</em></h2>
          <p className="contact-section__description">
            Have a place, a question or an early idea in mind? Tell us what you are considering.
          </p>
        </Reveal>
        <p className="contact-section__availability">
          <span className="contact-section__marker" aria-hidden="true" />
          Open to thoughtful collaborations
        </p>
      </div>

      <form className="contact-form" noValidate onSubmit={handleSubmit} onChange={clearFieldError}>
        <div className="contact-form__field">
          <label htmlFor="contact-name">Your name</label>
          <input
            id="contact-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            maxLength="100"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'contact-name-error' : undefined}
          />
          {errors.name && <span className="contact-form__error" id="contact-name-error">{errors.name}</span>}
        </div>

        <div className="contact-form__field">
          <label htmlFor="contact-email">Email address</label>
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            required
            maxLength="254"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'contact-email-error' : undefined}
          />
          {errors.email && <span className="contact-form__error" id="contact-email-error">{errors.email}</span>}
        </div>

        <div className="contact-form__field contact-form__field--message">
          <label htmlFor="contact-message">A little about your project</label>
          <textarea
            id="contact-message"
            name="message"
            rows="4"
            required
            maxLength="3000"
            aria-invalid={Boolean(errors.message)}
            aria-describedby={errors.message ? 'contact-message-error' : undefined}
          />
          {errors.message && <span className="contact-form__error" id="contact-message-error">{errors.message}</span>}
        </div>

        <div className="contact-form__submit-row">
          <button className="contact-form__submit" type="submit">
            <span>Review message</span>
            <span aria-hidden="true">↗</span>
          </button>
          <p className="contact-form__notice">Preview only · no message is sent</p>
        </div>
        <p className="contact-form__status" role="status" aria-live="polite">{status}</p>
      </form>

      <ImageReveal as="figure" className="contact-outro">
        <img
          src="/assets/studio/contact-study.webp"
          alt="A calm, light-filled living space with warm natural materials."
          width="1800"
          height="1150"
          loading="lazy"
          decoding="async"
        />
        <figcaption className="contact-outro__caption">
          <span>Madrid — Lisboa · NŌMA Architecture Studio</span>
          <strong>Let’s make room<br />for what’s next.</strong>
          <span>Atmosphere reference · not a built NŌMA project</span>
        </figcaption>
      </ImageReveal>
    </section>
  )
}
