import { useState, useEffect, useRef } from 'react'
import { callAIAgent } from '@/utils/aiAgent'
import { FiMessageCircle, FiX, FiMinus, FiSend } from 'react-icons/fi'
import { BsRobot } from 'react-icons/bs'

// Agent ID - hardcoded as required
const AGENT_ID = '695d68a4dc97770fcb84fb0e'

interface Message {
  id: string
  role: 'user' | 'agent'
  content: string
  timestamp: Date
}

// ==================== TYPING INDICATOR COMPONENT ====================
function TypingIndicator() {
  return (
    <div className="flex items-center gap-1.5">
      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
    </div>
  )
}

// ==================== CHAT BUBBLE COMPONENT ====================
function ChatBubble({ message, isUser }: { message: Message; isUser: boolean }) {
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
  }

  if (isUser) {
    return (
      <div className="flex justify-end mb-3 group">
        <div className="flex flex-col items-end">
          <div className="bg-blue-600 text-white rounded-2xl rounded-tr-none px-4 py-2.5 max-w-xs break-words">
            <p className="text-sm">{message.content}</p>
          </div>
          <span className="text-xs text-gray-500 mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
            {formatTime(message.timestamp)}
          </span>
        </div>
      </div>
    )
  }

  return (
    <div className="flex items-end gap-2 mb-3 group">
      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-200 flex-shrink-0">
        <BsRobot className="w-5 h-5 text-gray-600" />
      </div>
      <div className="flex flex-col items-start">
        <div className="bg-gray-100 text-gray-900 rounded-2xl rounded-tl-none px-4 py-2.5 max-w-xs break-words">
          <p className="text-sm">{message.content}</p>
        </div>
        <span className="text-xs text-gray-500 mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {formatTime(message.timestamp)}
        </span>
      </div>
    </div>
  )
}

// ==================== CHAT PANEL COMPONENT ====================
function ChatPanel({
  isOpen,
  onClose,
  messages,
  onSendMessage,
  isLoading,
  error,
}: {
  isOpen: boolean
  onClose: () => void
  messages: Message[]
  onSendMessage: (message: string) => void
  isLoading: boolean
  error: string | null
}) {
  const [input, setInput] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const suggestedQuestions = [
    'What is your return policy?',
    'How long does shipping take?',
    'Do you offer customer support?',
  ]

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return

    setInput('')
    onSendMessage(input)
  }

  const handleSuggestedQuestion = (question: string) => {
    setInput(question)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      if (!isLoading && input.trim()) {
        handleSendMessage(e as any)
      }
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed bottom-24 right-6 w-96 h-96 bg-white rounded-lg shadow-2xl border border-gray-200 flex flex-col z-50 animate-in slide-in-from-bottom duration-300">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-4 rounded-t-lg flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
            <BsRobot className="w-4 h-4" />
          </div>
          <div>
            <h2 className="font-semibold text-sm">Support</h2>
            <p className="text-xs text-blue-100">We typically reply within minutes</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-white/10 rounded transition-colors"
            aria-label="Minimize"
          >
            <FiMinus className="w-5 h-5" />
          </button>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-white/10 rounded transition-colors"
            aria-label="Close"
          >
            <FiX className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 bg-white">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-3">
              <BsRobot className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">Hi there!</h3>
            <p className="text-sm text-gray-600 mb-4">How can we help you today?</p>
            <div className="space-y-2 w-full px-2">
              {suggestedQuestions.map((question, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSuggestedQuestion(question)}
                  className="w-full text-left text-xs bg-gray-50 hover:bg-blue-50 text-gray-700 hover:text-blue-600 border border-gray-200 rounded-lg px-3 py-2 transition-colors font-medium"
                >
                  {question}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {messages.map((message) => (
              <ChatBubble key={message.id} message={message} isUser={message.role === 'user'} />
            ))}
            {isLoading && (
              <div className="flex items-end gap-2 mb-3">
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-200 flex-shrink-0">
                  <BsRobot className="w-5 h-5 text-gray-600" />
                </div>
                <div className="bg-gray-100 rounded-2xl rounded-tl-none px-4 py-2.5">
                  <TypingIndicator />
                </div>
              </div>
            )}
            {error && (
              <div className="mb-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Input Area */}
      <form onSubmit={handleSendMessage} className="border-t border-gray-200 bg-white rounded-b-lg p-4">
        <div className="flex gap-2">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => {
              setInput(e.target.value)
              e.target.style.height = 'auto'
              e.target.style.height = Math.min(e.target.scrollHeight, 100) + 'px'
            }}
            onKeyDown={handleKeyDown}
            placeholder="Type your message..."
            maxLength={500}
            disabled={isLoading}
            rows={1}
            className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none max-h-24 disabled:bg-gray-50 disabled:text-gray-500"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white rounded-lg px-4 py-2 transition-colors flex items-center justify-center"
            aria-label="Send message"
          >
            <FiSend className="w-4 h-4" />
          </button>
        </div>
        <p className="text-xs text-gray-500 mt-1">{input.length}/500</p>
      </form>
    </div>
  )
}

// ==================== CHAT WIDGET COMPONENT ====================
function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'agent',
      content: 'Hi! How can I help you today?',
      timestamp: new Date(Date.now() - 5 * 60000),
    },
    {
      id: '2',
      role: 'user',
      content: 'What is your return policy?',
      timestamp: new Date(Date.now() - 4 * 60000),
    },
    {
      id: '3',
      role: 'agent',
      content:
        'We offer a 30-day money-back guarantee on all purchases. If you are not completely satisfied with your purchase, you can return it within 30 days for a full refund.',
      timestamp: new Date(Date.now() - 3 * 60000),
    },
  ])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSendMessage = async (userMessage: string) => {
    setError(null)

    // Add user message to chat
    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: userMessage,
      timestamp: new Date(),
    }
    setMessages((prev) => [...prev, userMsg])

    // Call AI Agent
    setIsLoading(true)

    try {
      const result = await callAIAgent(userMessage, AGENT_ID)

      if (result.success && result.response) {
        // Extract response text
        let responseText = ''
        if (typeof result.response === 'string') {
          responseText = result.response
        } else if (result.response.response) {
          responseText = result.response.response
        } else if (result.response.message) {
          responseText = result.response.message
        } else {
          responseText = JSON.stringify(result.response)
        }

        const agentMsg: Message = {
          id: (Date.now() + 1).toString(),
          role: 'agent',
          content: responseText,
          timestamp: new Date(),
        }
        setMessages((prev) => [...prev, agentMsg])
      } else {
        setError(result.error || 'Failed to get response from support agent')
      }
    } catch (err) {
      setError('An error occurred. Please try again.')
      console.error('Chat error:', err)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      {/* Floating Chat Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 w-16 h-16 bg-gradient-to-br from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-full shadow-lg hover:shadow-xl flex items-center justify-center transition-all transform hover:scale-110 group z-40"
        aria-label="Open chat"
        title="Chat with us"
      >
        <div className="absolute inset-0 rounded-full bg-blue-500 opacity-0 group-hover:opacity-20 animate-pulse" />
        <FiMessageCircle className="w-7 h-7 relative z-10" />
      </button>

      {/* Chat Panel */}
      <ChatPanel
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        messages={messages}
        onSendMessage={handleSendMessage}
        isLoading={isLoading}
        error={error}
      />

      {/* Main Page Background */}
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-gray-50">
        {/* Header */}
        <header className="bg-white border-b border-gray-200">
          <div className="max-w-6xl mx-auto px-6 py-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg flex items-center justify-center">
                <FiMessageCircle className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-3xl font-bold text-gray-900">Customer Support</h1>
            </div>
            <p className="text-gray-600">Professional support powered by AI</p>
          </div>
        </header>

        {/* Hero Section */}
        <section className="max-w-6xl mx-auto px-6 py-20">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-bold text-gray-900 mb-4">
              We're Here to Help
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Click the chat button in the bottom right corner to get instant support from our AI-powered customer service agent.
            </p>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            {[
              {
                icon: '⚡',
                title: 'Instant Responses',
                description: 'Get answers to your questions immediately, 24/7',
              },
              {
                icon: '🎯',
                title: 'Accurate Information',
                description: 'Reliable answers about our products and policies',
              },
              {
                icon: '🔄',
                title: 'Conversation History',
                description: 'Full context is maintained throughout your chat',
              },
            ].map((feature, idx) => (
              <div
                key={idx}
                className="bg-white rounded-lg p-6 border border-gray-200 hover:border-blue-300 hover:shadow-lg transition-all"
              >
                <div className="text-4xl mb-3">{feature.icon}</div>
                <h3 className="font-semibold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600 text-sm">{feature.description}</p>
              </div>
            ))}
          </div>

          {/* FAQ Section */}
          <div className="bg-white rounded-lg border border-gray-200 p-8">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">Frequently Asked Questions</h3>
            <div className="space-y-4">
              {[
                {
                  q: 'What is your return policy?',
                  a: 'We offer a 30-day money-back guarantee on all purchases. If you are not completely satisfied, you can return items for a full refund.',
                },
                {
                  q: 'How long does shipping take?',
                  a: 'Standard shipping typically takes 5-7 business days. Express shipping options are available for faster delivery.',
                },
                {
                  q: 'Do you offer customer support?',
                  a: 'Yes! Our AI-powered support team is available 24/7 to answer your questions. Use the chat widget on the right.',
                },
              ].map((item, idx) => (
                <div key={idx} className="border-b border-gray-200 last:border-b-0 pb-4 last:pb-0">
                  <h4 className="font-semibold text-gray-900 mb-2">{item.q}</h4>
                  <p className="text-gray-600 text-sm">{item.a}</p>
                </div>
              ))}
            </div>
          </div>

          {/* CTA Section */}
          <div className="mt-16 bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg p-12 text-center text-white">
            <h3 className="text-3xl font-bold mb-4">Need Help?</h3>
            <p className="text-lg text-blue-100 mb-6 max-w-2xl mx-auto">
              Have a question? Our support team is ready to assist you. Click the chat button or contact us directly.
            </p>
            <button
              onClick={() => setIsOpen(true)}
              className="bg-white text-blue-600 hover:bg-blue-50 px-8 py-3 rounded-lg font-semibold transition-colors"
            >
              Start Chat
            </button>
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-gray-900 text-gray-300 mt-20">
          <div className="max-w-6xl mx-auto px-6 py-12">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
              <div>
                <h4 className="text-white font-semibold mb-4">Product</h4>
                <ul className="space-y-2 text-sm">
                  <li><a href="#" className="hover:text-white transition">Features</a></li>
                  <li><a href="#" className="hover:text-white transition">Pricing</a></li>
                  <li><a href="#" className="hover:text-white transition">Security</a></li>
                </ul>
              </div>
              <div>
                <h4 className="text-white font-semibold mb-4">Support</h4>
                <ul className="space-y-2 text-sm">
                  <li><a href="#" className="hover:text-white transition">Help Center</a></li>
                  <li><a href="#" className="hover:text-white transition">Documentation</a></li>
                  <li><a href="#" className="hover:text-white transition">Contact Us</a></li>
                </ul>
              </div>
              <div>
                <h4 className="text-white font-semibold mb-4">Company</h4>
                <ul className="space-y-2 text-sm">
                  <li><a href="#" className="hover:text-white transition">About</a></li>
                  <li><a href="#" className="hover:text-white transition">Blog</a></li>
                  <li><a href="#" className="hover:text-white transition">Careers</a></li>
                </ul>
              </div>
              <div>
                <h4 className="text-white font-semibold mb-4">Legal</h4>
                <ul className="space-y-2 text-sm">
                  <li><a href="#" className="hover:text-white transition">Privacy</a></li>
                  <li><a href="#" className="hover:text-white transition">Terms</a></li>
                  <li><a href="#" className="hover:text-white transition">Cookie Policy</a></li>
                </ul>
              </div>
            </div>
            <div className="border-t border-gray-800 pt-8 text-center text-sm">
              <p>&copy; 2024 Customer Support AI. All rights reserved.</p>
            </div>
          </div>
        </footer>
      </div>
    </>
  )
}

// ==================== MAIN EXPORT ====================
export default function Home() {
  return <ChatWidget />
}
