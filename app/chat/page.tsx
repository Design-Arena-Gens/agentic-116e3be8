'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { db, User, ChatMessage } from '@/lib/db';
import { initGemini, chatWithAI, translateText } from '@/lib/gemini';
import { ArrowLeft, Send, Mic, Languages } from 'lucide-react';
import Link from 'next/link';

export default function ChatPage() {
  const [user, setUser] = useState<User | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [language, setLanguage] = useState<'en' | 'hi'>('en');
  const [apiKey, setApiKey] = useState('');
  const [showApiKeyInput, setShowApiKeyInput] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  async function loadData() {
    const users = await db.users.toArray();
    if (users.length === 0) {
      router.push('/');
      return;
    }

    const currentUser = users[0];
    setUser(currentUser);

    const chatHistory = await db.chatMessages
      .where('userId')
      .equals(currentUser.id!)
      .toArray();

    setMessages(chatHistory);

    // Check if API key exists in localStorage
    const savedKey = localStorage.getItem('gemini_api_key');
    if (savedKey) {
      setApiKey(savedKey);
      initGemini(savedKey);
      setShowApiKeyInput(false);
    }
  }

  function scrollToBottom() {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }

  function handleApiKeySubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!apiKey.trim()) return;

    localStorage.setItem('gemini_api_key', apiKey);
    initGemini(apiKey);
    setShowApiKeyInput(false);
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || !user || loading) return;

    const userMessage = input.trim();
    setInput('');
    setLoading(true);

    try {
      // Get AI response
      const response = await chatWithAI(userMessage);

      // Save to database
      const chatMessage: ChatMessage = {
        userId: user.id!,
        message: userMessage,
        response: response,
        timestamp: new Date()
      };

      await db.chatMessages.add(chatMessage);

      // Update UI
      setMessages([...messages, chatMessage]);
    } catch (error) {
      console.error('Chat error:', error);
      alert('Failed to get response. Please check your API key and try again.');
    } finally {
      setLoading(false);
    }
  }

  async function handleVoiceInput() {
    try {
      if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        alert('Voice input not supported in this browser');
        return;
      }

      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.lang = language === 'hi' ? 'hi-IN' : 'en-US';
      recognition.interimResults = false;

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        alert('Voice input failed. Please try again.');
      };

      recognition.start();
    } catch (error) {
      console.error('Voice input error:', error);
      alert('Voice input not available');
    }
  }

  async function handleTranslate() {
    if (!input.trim()) return;

    setLoading(true);
    try {
      const targetLang = language === 'en' ? 'hi' : 'en';
      const translated = await translateText(input, targetLang);
      setInput(translated);
      setLanguage(targetLang);
    } catch (error) {
      console.error('Translation error:', error);
      alert('Translation failed. Please check your API key.');
    } finally {
      setLoading(false);
    }
  }

  if (showApiKeyInput) {
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white shadow-sm">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center space-x-3">
              <Link href="/dashboard" className="p-2 hover:bg-gray-100 rounded-full">
                <ArrowLeft className="w-6 h-6 text-gray-600" />
              </Link>
              <h1 className="text-xl font-bold text-gray-800">AI Chat Setup</h1>
            </div>
          </div>
        </header>

        <div className="container mx-auto px-4 py-8">
          <div className="bg-white rounded-xl shadow-sm p-6 max-w-md mx-auto">
            <h2 className="text-lg font-bold text-gray-800 mb-4">Enter Gemini API Key</h2>
            <p className="text-sm text-gray-600 mb-4">
              Get your free API key from{' '}
              <a
                href="https://makersuite.google.com/app/apikey"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
              >
                Google AI Studio
              </a>
            </p>
            <form onSubmit={handleApiKeySubmit} className="space-y-4">
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Enter your Gemini API key"
                className="input-field"
                required
              />
              <button type="submit" className="btn btn-primary w-full">
                Save & Continue
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Link href="/dashboard" className="p-2 hover:bg-gray-100 rounded-full">
                <ArrowLeft className="w-6 h-6 text-gray-600" />
              </Link>
              <h1 className="text-xl font-bold text-gray-800">AI Assistant</h1>
            </div>
            <button
              onClick={() => setShowApiKeyInput(true)}
              className="text-sm text-blue-600 hover:underline"
            >
              Change API Key
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-6" style={{ maxHeight: 'calc(100vh - 200px)' }}>
        <div className="container mx-auto max-w-3xl space-y-4">
          {messages.length === 0 ? (
            <div className="text-center py-16">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">🤖</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-600 mb-2">AI Assistant Ready</h3>
              <p className="text-gray-500">Ask me anything about driving, routes, or vehicle maintenance!</p>
            </div>
          ) : (
            messages.map((msg) => (
              <div key={msg.id} className="space-y-3">
                <div className="flex justify-end">
                  <div className="bg-blue-600 text-white rounded-2xl rounded-tr-sm px-4 py-3 max-w-[80%]">
                    <p>{msg.message}</p>
                  </div>
                </div>
                <div className="flex justify-start">
                  <div className="bg-white rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm max-w-[80%]">
                    <p className="text-gray-800">{msg.response}</p>
                  </div>
                </div>
              </div>
            ))
          )}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-white rounded-2xl px-4 py-3 shadow-sm">
                <p className="text-gray-500">Thinking...</p>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      <div className="bg-white border-t border-gray-200 px-4 py-4">
        <div className="container mx-auto max-w-3xl">
          <form onSubmit={handleSend} className="flex items-center space-x-2">
            <button
              type="button"
              onClick={handleVoiceInput}
              className="p-3 bg-gray-100 rounded-full hover:bg-gray-200"
            >
              <Mic className="w-5 h-5 text-gray-600" />
            </button>

            <button
              type="button"
              onClick={handleTranslate}
              className="p-3 bg-gray-100 rounded-full hover:bg-gray-200"
              disabled={loading || !input.trim()}
            >
              <Languages className="w-5 h-5 text-gray-600" />
            </button>

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Type in ${language === 'en' ? 'English' : 'Hindi'}...`}
              className="input-field flex-1"
              disabled={loading}
            />

            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="p-3 bg-blue-600 rounded-full hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="w-5 h-5 text-white" />
            </button>
          </form>
          <p className="text-xs text-gray-500 mt-2 text-center">
            Current language: {language === 'en' ? 'English' : 'हिंदी'}
          </p>
        </div>
      </div>
    </div>
  );
}
