import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/router';
import { customersAPI } from '../lib/api';

const COMMANDS = {
  help: 'help',
  list: 'list customers',
  add: 'add customer',
  invoice: 'open invoice',
  dashboard: 'go to dashboard',
  status: 'show stats',
};

const getBotResponse = async (input, router) => {
  const cmd = input.toLowerCase().trim();

  if (cmd === 'help' || cmd === '?') {
    return `Available commands:\n• list customers\n• add customer\n• open invoice\n• go to dashboard\n• show stats`;
  }

  if (cmd.includes('list customer') || cmd.includes('show customer')) {
    try {
      const res = await customersAPI.getAll({ limit: 5 });
      const names = res.data.customers.slice(0, 5).map((c) => `• ${c.name} (${c.status})`).join('\n');
      return `Recent customers (${res.data.total} total):\n${names}`;
    } catch {
      return 'Could not fetch customers. Please try again.';
    }
  }

  if (cmd.includes('add customer') || cmd.includes('new customer')) {
    router.push('/customers?action=add');
    return 'Opening the Add Customer form...';
  }

  if (cmd.includes('invoice') || cmd.includes('billing')) {
    router.push('/invoice');
    return 'Navigating to the Invoice module...';
  }

  if (cmd.includes('dashboard') || cmd.includes('home')) {
    router.push('/dashboard');
    return 'Taking you to the Dashboard...';
  }

  if (cmd.includes('stat') || cmd.includes('summary') || cmd.includes('overview')) {
    try {
      const res = await customersAPI.getStats();
      const s = res.data;
      return `📊 Quick Stats:\n• Total: ${s.total}\n• Active: ${s.active}\n• Leads: ${s.leads}\n• Inactive: ${s.inactive}`;
    } catch {
      return 'Could not fetch stats right now.';
    }
  }

  return `I didn't understand that. Type "help" to see available commands.`;
};

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { from: 'bot', text: 'Hi! I\'m your CRM assistant. Type "help" to see what I can do.' },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const router = useRouter();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = async (text) => {
    const msg = text || input.trim();
    if (!msg) return;

    setMessages((prev) => [...prev, { from: 'user', text: msg }]);
    setInput('');
    setLoading(true);

    const reply = await getBotResponse(msg, router);
    setMessages((prev) => [...prev, { from: 'bot', text: reply }]);
    setLoading(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') send();
  };

  return (
    <div className="chatbot-container">
      {open && (
        <div className="chatbot-window">
          <div className="chatbot-header">
            <div>
              <h3>CRM Assistant</h3>
              <p>Rule-based helper</p>
            </div>
            <button
              onClick={() => setOpen(false)}
              style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.8)', fontSize: 18, cursor: 'pointer' }}
            >
              ✕
            </button>
          </div>

          <div className="chatbot-messages">
            {messages.map((m, i) => (
              <div key={i} className={`chat-msg ${m.from}`} style={{ whiteSpace: 'pre-line' }}>
                {m.text}
              </div>
            ))}
            {loading && (
              <div className="chat-msg bot" style={{ opacity: 0.6 }}>Thinking...</div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="chatbot-commands">
            {Object.values(COMMANDS).map((cmd) => (
              <button key={cmd} className="cmd-chip" onClick={() => send(cmd)}>
                {cmd}
              </button>
            ))}
          </div>

          <div className="chatbot-input-area">
            <input
              type="text"
              placeholder="Type a command..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            <button className="btn btn-primary btn-sm" onClick={() => send()}>
              Send
            </button>
          </div>
        </div>
      )}

      <button className="chatbot-toggle" onClick={() => setOpen(!open)}>
        {open ? '✕' : '💬'}
      </button>
    </div>
  );
}
