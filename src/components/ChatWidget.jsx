import PlasmaRing from './PlasmaRing'
import { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Send, AlertCircle, MessageCircle, Mail, Sparkles } from 'lucide-react'
import { useLanguage } from '../i18n/context'
import { getChatReply } from '../chat/replies.js'

const MAX_MESSAGES = 15
const INVITE_DELAY = 4000

const servicePrompts = {
  'Sites Profissionais': 'Quero um site profissional',
  'Professional Websites': 'I want a professional website',
  'Automação': 'Como funciona a automação?',
  'Automation': 'How does automation work?',
  'Chatbots': { pt: 'Como um chatbot ajuda no atendimento?', en: 'How can a chatbot help with customer support?' },
  'Painéis & Relatórios': 'Como funciona um dashboard?',
  'Dashboards & Reports': 'How does a dashboard work?',
  'BarberBLinders': { pt: 'Como funciona o BarberBLinders?', en: 'How does BarberBLinders work?' },
  'SaaS & Plataformas': 'Como funciona uma plataforma SaaS?',
  'SaaS & Platforms': 'How does a SaaS platform work?',
  'PWA & Apps': { pt: 'Como um app PWA funciona no celular?', en: 'How does a PWA work on a phone?' },
}

export default function ChatWidget() {
  const { t, lang } = useLanguage()
  const [isOpen, setIsOpen] = useState(false)
  const [turns, setTurns] = useState([])
  const [input, setInput] = useState('')
  const [showInvite, setShowInvite] = useState(false)
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)
  const msgCount = turns.length
  const limitReached = msgCount >= MAX_MESSAGES
  const lastReply = turns.at(-1)?.reply
  const showContactOptions = limitReached || lastReply?.offerContact

  const openChat = useCallback(() => {
    setShowInvite(false)
    setIsOpen(true)
  }, [])

  const sendMessage = useCallback((message) => {
    const text = message.trim()
    if (!text) return
    const reply = getChatReply(text, lang)
    setTurns(previous => previous.length >= MAX_MESSAGES ? previous : [...previous, { text, reply }])
  }, [lang])

  useEffect(() => {
    function handleServiceClick(event) {
      const { service, tech } = event.detail ?? {}
      const entry = servicePrompts[service]
      const prompt = service === 'Tecnologia' && typeof tech === 'string'
        ? `${lang === 'en' ? 'I want to know about' : 'Quero saber sobre'} ${tech}`
        : typeof entry === 'string' ? entry : entry?.[lang]
      if (!prompt) return
      openChat()
      sendMessage(prompt)
    }
    window.addEventListener('open-chat-service', handleServiceClick)
    return () => window.removeEventListener('open-chat-service', handleServiceClick)
  }, [lang, openChat, sendMessage])

  useEffect(() => {
    if (isOpen) return
    const timer = setTimeout(() => setShowInvite(true), INVITE_DELAY)
    return () => clearTimeout(timer)
  }, [isOpen])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [isOpen, turns])

  useEffect(() => {
    if (isOpen && !limitReached) inputRef.current?.focus({ preventScroll: true })
  }, [isOpen, limitReached])

  // Mobile keyboard: adjust chat window when virtual keyboard opens/closes
  useEffect(() => {
    if (!isOpen) return
    const chatWindow = document.querySelector('.chat-window')
    if (!chatWindow) return

    const handleViewportResize = () => {
      const vv = window.visualViewport
      if (!vv) return
      const keyboardHeight = window.innerHeight - vv.height
      if (keyboardHeight > 100) {
        chatWindow.style.bottom = `${keyboardHeight + 8}px`
        chatWindow.style.maxHeight = `${vv.height - 80}px`
      } else {
        chatWindow.style.bottom = ''
        chatWindow.style.maxHeight = ''
      }
    }

    const vv = window.visualViewport
    if (vv) {
      vv.addEventListener('resize', handleViewportResize)
      vv.addEventListener('scroll', handleViewportResize)
    }
    return () => {
      if (vv) {
        vv.removeEventListener('resize', handleViewportResize)
        vv.removeEventListener('scroll', handleViewportResize)
      }
      if (chatWindow) {
        chatWindow.style.bottom = ''
        chatWindow.style.maxHeight = ''
      }
    }
  }, [isOpen])

  function handleSubmit(event) {
    event.preventDefault()
    if (!input.trim() || limitReached) return
    sendMessage(input)
    setInput('')
  }

  const messages = [
    { role: 'bot', text: t.chat.welcome, key: 'welcome' },
    ...turns.flatMap(({ text, reply }, index) => [
      { role: 'user', text, key: `user-${index}` },
      { role: 'bot', ...reply, key: `bot-${index}` },
    ]),
    ...(limitReached ? [{ role: 'bot', text: t.chat.limitMsg, key: 'limit' }] : []),
  ]

  return (
    <>
      {/* Popup invitation */}
      <AnimatePresence>
        {showInvite && !isOpen && (
          <motion.div
            className="chat-invite"
            initial={{ opacity: 0, y: 10, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.9 }}
          >
            <button type="button" aria-label={t.chat.closeBtn} className="chat-invite__close" onClick={() => setShowInvite(false)}>
              <X size={14} />
            </button>
            <p className="chat-invite__text">
              {t.chat.inviteText}
            </p>
            <button className="chat-invite__btn" onClick={openChat}>
              {t.chat.inviteBtn}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating button */}
      <button
        type="button"
        className="chat-fab"
        onClick={() => isOpen ? setIsOpen(false) : openChat()}
        aria-label={isOpen ? t.chat.closeBtn : t.chat.inviteBtn}
        aria-expanded={isOpen}
      >
        <PlasmaRing />
        {isOpen && <X size={20} className="chat-fab__close" aria-hidden="true" />}
      </button>

      {/* Chat window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="chat-window"
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
          >
            <div className="chat-header">
              <div className="chat-header__info">
                <div className="chat-header__avatar">
                  <PlasmaRing />
                </div>
                <div>
                  <div className="chat-header__name">{t.chat.headerName}</div>
                  <div className="chat-header__status">{t.chat.headerStatus}</div>
                </div>
              </div>
              <div className="chat-header__right">
                <span className="chat-header__counter">{msgCount}/{MAX_MESSAGES}</span>
                <button type="button" aria-label={t.chat.closeBtn} className="chat-header__close" onClick={() => setIsOpen(false)}>
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="chat-messages" role="log" aria-label={t.chat.headerName}>
              {messages.map(msg => (
                <motion.div
                  key={msg.key}
                  className={`chat-msg ${msg.role === 'user' ? 'chat-msg--user' : 'chat-msg--bot'}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  {msg.role === 'bot' && (
                    <div className="chat-msg__avatar">
                      <Sparkles size={14} style={{ color: '#e8b931' }} />
                    </div>
                  )}
                  <div className="chat-msg__bubble">
                    <div className="chat-msg__text">{msg.text}</div>
                    {msg.link && (
                      <a className="chat-msg__follow" href={msg.link.href} onClick={msg.link.href.startsWith('#') ? () => setIsOpen(false) : undefined}>
                        {msg.link.label} →
                      </a>
                    )}
                  </div>
                </motion.div>
              ))}

              {/* Contact options */}
              {showContactOptions && (
                <motion.div
                  className="chat-contact-options"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <p className="chat-contact-options__label">{t.chat.contactLabel}</p>
                  <div className="chat-contact-options__buttons">
                    <a className="chat-contact-btn chat-contact-btn--instagram" href="https://www.instagram.com/igor_works" target="_blank" rel="noopener noreferrer">
                      <MessageCircle size={16} />
                      <span>{t.chat.contactInstagram}</span>
                    </a>
                    <a className="chat-contact-btn chat-contact-btn--email" href={`mailto:igorlsdev30@gmail.com?subject=${encodeURIComponent(t.chat.contactSubject)}`}>
                      <Mail size={16} />
                      <span>{t.chat.contactEmail}</span>
                    </a>
                  </div>
                </motion.div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {!limitReached && (!msgCount || lastReply?.showMenu) && (
              <div className="chat-quick">
                {t.chat.quickQuestions.map((q) => (
                  <button
                    key={q}
                    className="chat-quick__btn"
                    type="button"
                    onClick={() => { setInput(''); sendMessage(q) }}
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            {msgCount >= MAX_MESSAGES - 3 && !limitReached && (
              <motion.div className="chat-warning" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                <AlertCircle size={14} />
                <span>{t.chat.warningLeft.replace('{n}', MAX_MESSAGES - msgCount)}</span>
              </motion.div>
            )}

            <form className="chat-input" onSubmit={handleSubmit}>
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                aria-label={t.chat.placeholder}
                placeholder={limitReached ? t.chat.limitReached : t.chat.placeholder}
                className="chat-input__field"
                disabled={limitReached}
              />
              <button type="submit" className="chat-input__send" aria-label={t.chat.send} disabled={!input.trim() || limitReached}>
                <Send size={18} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
