import React, { useState, useEffect, useRef } from 'react';
import { useUser } from '@/contexts/UserContext';
import { ARIAAvatar, AvatarState } from '@/components/ARIAAvatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Zap, Save, Trash2, X, AlertTriangle, Check, BrainCircuit, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const SPAM_WORDS = ['urgent','free','cash','guarantee','winner','prize','click here','buy now','limited time','act now','no cost','earn money','risk free','order now','special offer','apply now','bargain','bonus','cheap','congratulations','dear friend','discount','double your','earn extra','exclusive deal','extra cash','fantastic','fast cash','final notice','for free','for only','get paid','get rich','giveaway','gratis','great offer','incredible deal','instant access','lowest price','luxury','make money','miracle','money back','no fees','no obligation','no risk','offer expires','once in a lifetime','one time','opportunity','please read','potential earnings','pure profit','remove','satisfaction guaranteed','save big','serious cash','subscribe','the best','unsubscribe','visit our website','while supplies last','you have been selected','you won'];

const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;
const GROQ_MODEL = 'llama-3.3-70b-versatile';

interface AnalysisResult {
  score: number;
  personalReaction: string;
  suggestions: { type: string; text: string }[];
  tone: string;
  strength: string;
  weakness: string;
}

export default function Architect() {
  const { userData } = useUser();
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [templateName, setTemplateName] = useState('Untitled Template');
  const [foundSpamWords, setFoundSpamWords] = useState<string[]>([]);
  
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  
  const [avatarState, setAvatarState] = useState<AvatarState>('neutral');
  const [avatarMessage, setAvatarMessage] = useState<string | null>("I'm ARIA. Ready to analyze your copy when you are.");

  // Pick up template handed off from ARIA chat
  useEffect(() => {
    const pending = sessionStorage.getItem('aria_pending_template');
    if (pending) {
      try {
        const tpl = JSON.parse(pending);
        if (tpl.subject) setSubject(tpl.subject);
        if (tpl.body) setBody(tpl.body);
        setTemplateName('ARIA Draft');
        setAvatarState('excited');
        setAvatarMessage(`Loaded the template I drafted for you, ${userData.userName || 'friend'}. Tweak it and hit Analyze.`);
      } catch {}
      sessionStorage.removeItem('aria_pending_template');
    }
  }, []);

  // Scan for spam words continuously
  useEffect(() => {
    const text = (subject + ' ' + body).toLowerCase();
    const found = SPAM_WORDS.filter(word => text.includes(word.toLowerCase()));
    setFoundSpamWords(found);

    if (found.length > 2 && avatarState !== 'thinking') {
      setAvatarState('thinking');
      setAvatarMessage("I'm seeing quite a few spam trigger words. Be careful.");
    } else if (found.length === 0 && body.length > 50 && avatarState === 'thinking') {
      setAvatarState('happy');
      setAvatarMessage("Much cleaner. Looking good!");
    }
  }, [subject, body]);

  const handleAnalyze = async () => {
    if (!subject || !body) return;
    
    setIsAnalyzing(true);
    setAvatarState('thinking');
    setAvatarMessage(`Analyzing ${userData.userName}'s copy against modern filters...`);
    
    if (!GROQ_API_KEY) {
      setTimeout(() => {
        setIsAnalyzing(false);
        setAvatarState('excited');
        setAvatarMessage("API key missing. I'm running in simulation mode.");
        setAnalysis({
          score: 8.5,
          personalReaction: `Wow ${userData.userName}, this is remarkably well crafted for a simulation!`,
          suggestions: [
            { type: "subject", text: "Quick question about your delivery stack" },
            { type: "body_tweak", text: "Soften the call to action in the last sentence." }
          ],
          tone: "Professional",
          strength: "Clear value prop",
          weakness: "Slightly formal"
        });
      }, 1500);
      return;
    }

    try {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${GROQ_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: GROQ_MODEL,
          messages: [{
            role: 'user',
            content: `You are ARIA, ${userData.userName}'s personal AI email coach. Analyze this cold email and respond ONLY with valid JSON (no markdown):
Subject: ${subject}
Body: ${body}

JSON structure:
{
  "score": <number 1-10 with one decimal>,
  "personalReaction": "<personal message to ${userData.userName} in 1-2 sentences, use their name>",
  "suggestions": [
    {"type": "subject", "text": "<alternative subject line>"},
    {"type": "subject", "text": "<alternative subject line 2>"},
    {"type": "body_tweak", "text": "<specific improvement>"}
  ],
  "tone": "<Warm|Formal|Pushy|Casual|Professional|Aggressive|Perfect>",
  "strength": "<one key strength in 8 words or less>",
  "weakness": "<one key weakness in 8 words or less>"
}`
          }],
          temperature: 0.7,
          max_tokens: 800
        })
      });
      
      const data = await response.json();
      const raw = data.choices[0]?.message?.content || '{}';
      const match = raw.match(/\{[\s\S]*\}/);
      const result = JSON.parse(match ? match[0] : raw) as AnalysisResult;
      
      setAnalysis(result);
      
      if (result.score >= 8) setAvatarState('excited');
      else if (result.score >= 6) setAvatarState('happy');
      else setAvatarState('neutral');
      
      setAvatarMessage(result.personalReaction);

    } catch (error) {
      console.error(error);
      setAvatarState('neutral');
      setAvatarMessage("I hit a snag analyzing that. Check the logs.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const applySuggestion = (suggestion: {type: string, text: string}) => {
    if (suggestion.type === 'subject') {
      setSubject(suggestion.text);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-100px)] relative">
      <div className="flex justify-between items-center mb-6 shrink-0">
        <div>
          <h1 className="text-3xl font-[Syne] font-bold gradient-text">Email Architect</h1>
          <p className="text-muted-foreground mt-1">Compose and validate copy against AI spam heuristics.</p>
        </div>
        <div className="flex items-center gap-4">
          <Input 
            value={templateName}
            onChange={(e) => setTemplateName(e.target.value)}
            className="w-48 bg-transparent border-0 border-b border-border rounded-none focus-visible:ring-0 focus-visible:border-primary px-0 font-mono text-sm"
            data-testid="input-template-name"
          />
          <Button variant="outline" size="sm" className="border-primary/30 text-primary hover:bg-primary/10">
            <Save size={14} className="mr-2" /> Save
          </Button>
          <Button variant="outline" size="sm" className="border-border hover:bg-destructive/10 hover:text-destructive" onClick={() => {setSubject(''); setBody(''); setAnalysis(null);}}>
            <Trash2 size={14} className="mr-2" /> Clear
          </Button>
        </div>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row gap-6 min-h-0">
        {/* Editor Panel */}
        <div className="flex-1 flex flex-col gap-4">
          <div className="glass-card p-4 flex flex-col gap-4 flex-1">
            <div>
              <Input 
                placeholder="Subject Line" 
                value={subject}
                onChange={e => setSubject(e.target.value)}
                className="bg-background/50 border-border text-lg font-medium h-12"
                data-testid="input-subject"
              />
            </div>
            
            <div className="flex-1 relative flex flex-col">
              <Textarea 
                placeholder="Compose your message here..."
                value={body}
                onChange={e => setBody(e.target.value)}
                className="flex-1 bg-background/50 border-border font-mono text-sm resize-none p-4"
                data-testid="input-body"
              />
              
              <div className="absolute bottom-4 right-4 flex gap-4 text-xs font-mono text-muted-foreground bg-background/80 px-3 py-1.5 rounded border border-border/50 backdrop-blur pointer-events-none">
                <span>{body.length} chars</span>
                <span>{body.split(/\s+/).filter(w => w.length > 0).length} words</span>
              </div>
            </div>

            <div className="flex justify-between items-center">
              <div className="flex gap-2 flex-wrap max-w-[60%]">
                <AnimatePresence>
                  {foundSpamWords.map(word => (
                    <motion.div 
                      key={word}
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0, opacity: 0 }}
                      className="px-2 py-1 bg-destructive/10 text-destructive text-xs font-mono rounded border border-destructive/20 flex items-center gap-1"
                    >
                      <AlertTriangle size={10} /> {word}
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
              
              <Button 
                onClick={handleAnalyze} 
                disabled={isAnalyzing || !subject || !body}
                className="bg-primary hover:bg-primary/90 min-w-[140px] shadow-[0_0_20px_rgba(79,142,247,0.3)] transition-all"
                data-testid="btn-analyze"
              >
                {isAnalyzing ? (
                  <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}>
                    <RefreshCw size={16} />
                  </motion.div>
                ) : (
                  <><BrainCircuit size={16} className="mr-2" /> Analyze Copy</>
                )}
              </Button>
            </div>
          </div>
        </div>

        {/* Analysis Panel */}
        <div className="w-full lg:w-[400px] flex flex-col shrink-0">
          <div className="glass-card p-6 flex-1 overflow-y-auto">
            {!analysis && !isAnalyzing ? (
              <div className="h-full flex flex-col items-center justify-center text-center opacity-50">
                <BrainCircuit className="w-12 h-12 text-muted-foreground mb-4" />
                <p className="font-mono text-sm">Awaiting copy for analysis.</p>
                <p className="text-xs mt-2 max-w-[250px]">ARIA will score your email against modern spam filters and suggest improvements.</p>
              </div>
            ) : isAnalyzing ? (
              <div className="h-full flex flex-col items-center justify-center text-center">
                <div className="w-12 h-12 border-2 border-primary border-t-transparent rounded-full animate-spin mb-4" />
                <p className="font-mono text-sm animate-pulse text-primary">Processing syntax heuristics...</p>
              </div>
            ) : analysis && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                
                <div className="flex items-center justify-between pb-6 border-b border-border/50">
                  <div>
                    <h3 className="text-sm font-mono text-muted-foreground uppercase mb-1">Spam Score</h3>
                    <div className="flex items-end gap-2">
                      <span className={`text-4xl font-bold font-mono ${analysis.score >= 8 ? 'text-green-400' : analysis.score >= 5 ? 'text-accent' : 'text-destructive'}`}>
                        {analysis.score}
                      </span>
                      <span className="text-muted-foreground mb-1">/10</span>
                    </div>
                  </div>
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center border-4 ${analysis.score >= 8 ? 'border-green-400 bg-green-400/10' : analysis.score >= 5 ? 'border-accent bg-accent/10' : 'border-destructive bg-destructive/10'}`}>
                    {analysis.score >= 8 ? <Check size={24} className="text-green-400" /> : <AlertTriangle size={24} className={analysis.score >= 5 ? 'text-accent' : 'text-destructive'} />}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-background/50 rounded border border-border">
                    <p className="text-[10px] text-muted-foreground uppercase font-mono mb-1">Tone Analysis</p>
                    <p className="text-sm font-medium">{analysis.tone}</p>
                  </div>
                  <div className="p-3 bg-background/50 rounded border border-border">
                    <p className="text-[10px] text-muted-foreground uppercase font-mono mb-1">Key Strength</p>
                    <p className="text-sm font-medium text-green-400 truncate">{analysis.strength}</p>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                    <Zap size={14} className="text-accent" /> ARIA Suggestions
                  </h3>
                  <div className="space-y-3">
                    {analysis.suggestions.map((sug, i) => (
                      <div key={i} className="p-3 bg-accent/5 border border-accent/20 rounded hover:border-accent/40 transition-colors cursor-pointer group" onClick={() => applySuggestion(sug)}>
                        <p className="text-[10px] text-accent uppercase font-mono mb-1">{sug.type.replace('_', ' ')}</p>
                        <p className="text-sm">{sug.text}</p>
                        {sug.type === 'subject' && (
                          <div className="text-[10px] text-muted-foreground mt-2 opacity-0 group-hover:opacity-100 transition-opacity">Click to apply</div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

              </motion.div>
            )}
          </div>
        </div>
      </div>

      {avatarMessage && (
        <div className="fixed bottom-28 right-6 z-40 max-w-[280px] p-4 glass-card border-primary/30 rounded-2xl rounded-br-sm text-sm text-foreground text-center leading-relaxed shadow-[0_0_20px_rgba(79,142,247,0.2)]">
          {avatarMessage}
        </div>
      )}
    </div>
  );
}
