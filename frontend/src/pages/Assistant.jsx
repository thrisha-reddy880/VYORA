import { useEffect, useRef, useState } from 'react'
import {
  Check,
  HandCoins,
  Info,
  Languages,
  Mic,
  Package,
  Receipt,
  Send,
  Sparkles,
  TrendingUp,
  User,
} from 'lucide-react'
import Badge from '../components/ui/Badge.jsx'
import Card, { CardHeader } from '../components/ui/Card.jsx'
import PageHeader from '../components/ui/PageHeader.jsx'
import { assistantApi } from '../api/endpoints.js'
import {
  GREETINGS,
  LANGUAGES,
  SUGGESTED_QUESTIONS,
} from '../data/assistantDemo.js'
import { formatDate, todayISO } from '../utils/date.js'

const CAPABILITIES = [
  { icon: TrendingUp, text: "Today's sales, expenses and estimated profit" },
  { icon: Package, text: 'Which products are running low on stock' },
  { icon: HandCoins, text: 'Who has pending udhaar and how much' },
  { icon: Receipt, text: 'Where your money went this week' },
]

const LANGUAGE_NAMES = {
  en: 'English',
  te: 'Telugu',
  hi: 'Hindi',
}

export default function Assistant() {
  const [language, setLanguage] = useState('en')

  const [messages, setMessages] = useState(() => [
    {
      id: 'welcome',
      role: 'assistant',
      text: GREETINGS.en,
      demo: true,
    },
  ])

  const [input, setInput] = useState('')
  const [pending, setPending] = useState(false)
  const [listening, setListening] = useState(false)
  const [voiceError, setVoiceError] = useState('')

  const bodyRef = useRef(null)
  const recognitionRef = useRef(null)
  const messageId = useRef(0)

  const currentLanguage =
    LANGUAGES.find((entry) => entry.code === language) ?? LANGUAGES[0]

  useEffect(() => {
    const node = bodyRef.current

    if (node) {
      node.scrollTop = node.scrollHeight
    }
  }, [messages, pending])

  const speechSupported =
    typeof window !== 'undefined' &&
    Boolean(window.SpeechRecognition || window.webkitSpeechRecognition)

  useEffect(
    () => () => {
      recognitionRef.current?.abort?.()
    },
    [],
  )

  function nextId() {
    messageId.current += 1
    return `msg-${messageId.current}`
  }

  function changeLanguage(code) {
    setLanguage(code)

    setMessages((previous) =>
      previous.length <= 1
        ? [
            {
              id: 'welcome',
              role: 'assistant',
              text: GREETINGS[code],
              demo: true,
            },
          ]
        : previous,
    )
  }

  async function sendQuestion(rawText) {
    const question = (rawText ?? input).trim()

    if (!question || pending) return

    const userMessage = {
      id: nextId(),
      role: 'user',
      text: question,
      demo: false,
    }

    setMessages((previous) => [...previous, userMessage])
    setInput('')
    setPending(true)

    try {
      const reply = await assistantApi.ask({
        message: question,
        language: LANGUAGE_NAMES[language] || 'English',
      })

      setMessages((previous) => [
        ...previous,
        {
          id: nextId(),
          role: 'assistant',
          text: reply.text,
          demo: false,
          error: false,
        },
      ])
    } catch (error) {
      console.error('[VYORA AI] Assistant request failed:', error)

      setMessages((previous) => [
        ...previous,
        {
          id: nextId(),
          role: 'assistant',
          text:
            error.response?.data?.message ||
            error.message ||
            'Unable to connect to VYORA AI. Please try again.',
          demo: false,
          error: true,
        },
      ])
    } finally {
      setPending(false)
    }
  }
  function toggleMicrophone() {
    if (listening) {
      recognitionRef.current?.stop?.()
      setListening(false)
      return
    }
    const Recognition =
      window.SpeechRecognition || window.webkitSpeechRecognition
    if (!Recognition) {
      setVoiceError(
        'Voice input is not supported in this browser. Please type instead.',
      )
      return
    }

    try {
      const recognition = new Recognition()
      recognition.lang = currentLanguage.speechCode
      recognition.interimResults = false
      recognition.maxAlternatives = 1
      recognition.onresult = (event) => {
        const transcript =
          event.results?.[0]?.[0]?.transcript ?? ''
        if (transcript) {
          setInput((previous) =>
            previous ? `${previous} ${transcript}` : transcript,
          )
        }
      }
      recognition.onerror = () => {
        setListening(false)
        setVoiceError('Voice recognition failed. Please try again.')
      }
      recognition.onend = () => {
        setListening(false)
      }
      recognitionRef.current = recognition
      setVoiceError('')
      recognition.start()
      setListening(true)
    } catch {
      setListening(false)
      setVoiceError(
        'Could not start the microphone. Check your browser permissions.',
      )
    }
  }
  return (
    <>
      <PageHeader
        title="AI Assistant"
        subtitle="Ask about your shop in your own language and get a straight answer."
        actions={
          <div
            className="lang-switch"
            role="group"
            aria-label="Assistant language"
          >
            {LANGUAGES.map((option) => (
              <button
                key={option.code}
                type="button"
                className={`lang-btn ${
                  option.code === language ? 'is-active' : ''
                }`.trim()}
                onClick={() => changeLanguage(option.code)}
                aria-pressed={option.code === language}
              >
                {option.native}
              </button>
            ))}
          </div>
        }
      />

      <div className="assistant-shell">
        <Card className="chat-card">
          <div className="chat-head">
            <span className="chat-avatar chat-avatar--bot">
              <Sparkles aria-hidden="true" />
            </span>

            <div className="chat-head-text">
              <p className="chat-head-title">
                VYORA Assistant
                <Badge tone="brand">Adaption AI</Badge>
              </p>

              <p className="chat-head-sub">
                {currentLanguage.label} · powered by live AI business assistance
              </p>
            </div>
          </div>

          <div className="chat-body" ref={bodyRef}>
            <p className="chat-day">{formatDate(todayISO())}</p>

            {messages.map((message) => (
              <div
                key={message.id}
                className={`chat-message ${
                  message.role === 'user' ? 'is-user' : ''
                }`.trim()}
              >
                <span
                  className={`chat-avatar ${
                    message.role === 'user'
                      ? 'chat-avatar--user'
                      : 'chat-avatar--bot'
                  }`}
                >
                  {message.role === 'user' ? (
                    <User aria-hidden="true" />
                  ) : (
                    <Sparkles aria-hidden="true" />
                  )}
                </span>

                <div className="chat-bubble-wrap">
                  <div className="chat-bubble">
                    {message.text}
                  </div>

                  <span className="chat-meta">
                    {message.role === 'user'
                      ? 'You'
                      : 'VYORA Assistant'}
                    {message.demo ? ' · welcome message' : ''}
                    {message.error ? ' · connection error' : ''}
                  </span>
                </div>
              </div>
            ))}

            {pending && (
              <div className="chat-message">
                <span className="chat-avatar chat-avatar--bot">
                  <Sparkles aria-hidden="true" />
                </span>

                <div className="chat-bubble-wrap">
                  <div className="chat-bubble">
                    <span
                      className="chat-typing"
                      aria-label="Assistant is typing"
                    >
                      <span />
                      <span />
                      <span />
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="chat-composer">
            <div className="chat-suggestions">
              {SUGGESTED_QUESTIONS[language].map((question) => (
                <button
                  key={question}
                  type="button"
                  className="chip"
                  onClick={() => sendQuestion(question)}
                  disabled={pending}
                >
                  {question}
                </button>
              ))}
            </div>

            <form
              className="chat-input-row"
              onSubmit={(event) => {
                event.preventDefault()
                sendQuestion()
              }}
            >
              <label
                className="sr-only"
                htmlFor="assistant-input"
              >
                Your question
              </label>

              <input
                id="assistant-input"
                className="chat-input"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder={currentLanguage.placeholder}
                autoComplete="off"
              />

              <button
                type="button"
                className={`mic-btn ${
                  listening ? 'is-listening' : ''
                }`.trim()}
                onClick={toggleMicrophone}
                aria-label={
                  listening ? 'Stop listening' : 'Speak your question'
                }
                aria-pressed={listening}
                title={
                  speechSupported
                    ? 'Speak your question'
                    : 'Voice input is not supported in this browser'
                }
                disabled={!speechSupported || pending}
              >
                <Mic aria-hidden="true" />
              </button>

              <button
                type="submit"
                className="chat-send"
                aria-label="Send question"
                disabled={pending || !input.trim()}
              >
                <Send aria-hidden="true" />
              </button>
            </form>

            <p className="chat-hint">
              <Info aria-hidden="true" />

              {listening
                ? 'Listening… speak now.'
                : voiceError ||
                  (speechSupported
                    ? `Powered by Adaption AI · Voice input in ${currentLanguage.label}.`
                    : 'Voice input is not supported in this browser. Please type your question.')}
            </p>
          </div>
        </Card>

        <div className="assistant-aside">
          <Card>
            <CardHeader
              title="What I can help with"
              icon={Sparkles}
            />

            <div className="card-body">
              <ul className="aside-list">
                {CAPABILITIES.map((item) => {
                  const Icon = item.icon

                  return (
                    <li key={item.text}>
                      <Icon aria-hidden="true" />
                      <span>{item.text}</span>
                    </li>
                  )
                })}
              </ul>
            </div>
          </Card>

          <Card>
            <CardHeader
              title="Languages"
              subtitle="Switch any time"
              icon={Languages}
            />

            <div className="card-body">
              <ul className="aside-list">
                {LANGUAGES.map((option) => (
                  <li key={option.code}>
                    {option.code === language ? (
                      <Check aria-hidden="true" />
                    ) : (
                      <span
                        className="aside-spacer"
                        aria-hidden="true"
                      />
                    )}

                    <span>
                      {option.native} · {option.label}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </Card>

          <Card>
            <CardHeader
              title="About VYORA AI"
              icon={Info}
            />

            <div className="card-body">
              <p className="empty-text aside-note">
                VYORA uses Adaption AI to understand your questions
                and provide business insights using your shop's
                available records. It supports English, Telugu and
                Hindi. AI-generated transaction changes still
                require your confirmation.
              </p>
            </div>
          </Card>
        </div>
      </div>
    </>
  )
}