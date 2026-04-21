import React, { useState, useRef, useEffect } from 'react';
import { useLocation } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, X, Sparkles, FileText, Loader2 } from 'lucide-react';
import { ARIAAvatar, AvatarState } from '@/components/ARIAAvatar';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useUser } from '@/contexts/UserContext';

const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;
const GROQ_MODEL = 'llama-3.3-70b-versatile';

interface ParsedTemplate {
  subject: string;
  body: string;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  template?: ParsedTemplate | null;
}

function parseTemplate(text: string): ParsedTemplate | null {
  const subjectMatch = text.match(/(?:^|\n)\s*\**\s*subject\s*\**\s*:\s*(.+?)(?:\n|$)/i);
  const bodyMatch = text.match(/(?:^|\n)\s*\**\s*body\s*\**\s*:?\s*\n([\s\S]+)/i);
  if (subjectMatch && bodyMatch) {
    return {
      subject: subjectMatch[1].trim().replace(/^["']|["']$/g, ''),
      body: bodyMatch[1].trim().replace(/```[a-z]*\n?|\n?```/gi, '').trim(),
    };
  }
  return null;
}

export function ARIAChatBot() {
  const { userData } = useUser();
  const [, navigate] = useLocation();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [avatarState, setAvatarState] = useState<AvatarState>('neutral');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content: `Hi ${userData.userName || 'there'} — I'm ARIA. Ask me anything about deliverability, or say "make me a cold email template for ___" and I'll draft one you can drop straight into the Architect.`,
    },
  ]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isThinking]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || isThinking) return;

    const newMessages: ChatMessage[] = [...messages, { role: 'user', content: text }];
    setMessages(newMessages);
    setInput('');
    setIsThinking(true);
    setAvatarState('thinking');

    if (!GROQ_API_KEY) {
      setTimeout(() => {
        setMessages([
          ...newMessages,
          { role: 'assistant', content: "I'm running in offline mode (no API key set). Add VITE_GROQ_API_KEY to enable live chat." },
        ]);
        setIsThinking(false);
        setAvatarState('neutral');
      }, 800);
      return;
    }

    try {
      const systemPrompt = `You are ARIA, ${userData.userName || 'the operator'}'s personal AI email deliverability coach inside the Inbox Guardian Suite. You're warm, sharp, and concise. Help with cold email strategy, deliverability, warm-up, spam-filter avoidance, and copywriting.

When the user asks you to write or draft an email template, ALWAYS reply in this exact format and nothing else surrounding it:

Subject: <the subject line>
Body:
<the full email body, multi-line, no quotes, no markdown fences>

For all other questions, reply conversationally in 1-3 short paragraphs. Never use markdown headings or bullet symbols heavier than a dash.`;

      const apiMessages = [
        { role: 'system', content: systemPrompt },
        ...newMessages.map((m) => ({ role: m.role, content: m.content })),
      ];

      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${GROQ_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: GROQ_MODEL,
          messages: apiMessages,
          temperature: 0.8,
          max_tokens: 700,
        }),
      });

      const data = await res.json();
      const reply = data.choices?.[0]?.message?.content?.trim() || "Sorry, I drew a blank.";
      const template = parseTemplate(reply);

      setMessages([...newMessages, { role: 'assistant', content: reply, template }]);
      setAvatarState(template ? 'excited' : 'happy');
      setTimeout(() => setAvatarState('neutral'), 2500);
    } catch (err) {
      console.error(err);
      setMessages([
        ...newMessages,
        { role: 'assistant', content: 'I hit a snag reaching my brain. Try again in a moment.' },
      ]);
      setAvatarState('neutral');
    } finally {
      setIsThinking(false);
    }
  };

  const useTemplate = (tpl: ParsedTemplate) => {
    sessionStorage.setItem('aria_pending_template', JSON.stringify(tpl));
    setOpen(false);
    navigate('/architect');
  };

  return (
    <>
      {/* Floating Avatar Button */}
      <motion.button
        onClick={() => setOpen(true)}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.95 }}
        className="fixed bottom-6 right-6 z-50 cursor-pointer group"
        data-testid="btn-aria-chat"
        aria-label="Open chat with ARIA"
      >
        <div className="absolute inset-0 bg-primary/30 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
        <ARIAAvatar state={avatarState} />
        <motion.div
          className="absolute -top-1 -right-1 w-5 h-5 bg-accent rounded-full flex items-center justify-center border-2 border-background"
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 2 }}
        >
          <Sparkles size={10} className="text-background" />
        </motion.div>
      </motion.button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg p-0 gap-0 bg-card/95 backdrop-blur-xl border-primary/20 shadow-[0_0_60px_rgba(79,142,247,0.25)]">
          <DialogTitle className="sr-only">Chat with ARIA</DialogTitle>

          {/* Header */}
          <div className="flex items-center gap-3 p-4 border-b border-border/50">
            <div className="shrink-0">
              <ARIAAvatar state={isThinking ? 'thinking' : avatarState} sizeClassName="w-10 h-10" />
            </div>
            <div className="flex-1">
              <h3 className="font-[Syne] font-bold text-lg gradient-text">ARIA</h3>
              <p className="text-[11px] text-muted-foreground font-mono tracking-wider">
                // {isThinking ? 'THINKING...' : 'ONLINE'}
              </p>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="text-muted-foreground hover:text-foreground transition-colors p-1"
              aria-label="Close chat"
            >
              <X size={18} />
            </button>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="h-[400px] overflow-y-auto px-4 py-4 space-y-4">
            <AnimatePresence initial={false}>
              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${
                      msg.role === 'user'
                        ? 'bg-primary text-primary-foreground rounded-br-sm'
                        : 'glass-card border-primary/20 rounded-bl-sm'
                    }`}
                  >
                    {msg.template ? (
                      <div className="space-y-3">
                        <div>
                          <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider mb-1">Subject</p>
                          <p className="font-medium text-foreground">{msg.template.subject}</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider mb-1">Body</p>
                          <p className="whitespace-pre-wrap text-foreground/90 text-xs leading-relaxed font-mono">
                            {msg.template.body}
                          </p>
                        </div>
                        <Button
                          size="sm"
                          onClick={() => useTemplate(msg.template!)}
                          className="w-full bg-accent hover:bg-accent/90 text-accent-foreground mt-2"
                          data-testid="btn-use-template"
                        >
                          <FileText size={14} className="mr-2" />
                          Use in Architect
                        </Button>
                      </div>
                    ) : (
                      <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                    )}
                  </div>
                </motion.div>
              ))}
              {isThinking && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex justify-start"
                >
                  <div className="glass-card border-primary/20 rounded-2xl rounded-bl-sm px-4 py-3 flex items-center gap-2">
                    <Loader2 size={14} className="animate-spin text-primary" />
                    <span className="text-xs text-muted-foreground font-mono">aria is composing...</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Input */}
          <div className="p-4 border-t border-border/50 flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Ask ARIA anything, or request a template..."
              disabled={isThinking}
              className="flex-1 bg-background/60 border-border focus-visible:ring-primary/40"
              data-testid="input-aria-chat"
            />
            <Button
              onClick={handleSend}
              disabled={isThinking || !input.trim()}
              className="bg-primary hover:bg-primary/90 shadow-[0_0_15px_rgba(79,142,247,0.3)]"
              data-testid="btn-send-aria"
            >
              <Send size={16} />
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
