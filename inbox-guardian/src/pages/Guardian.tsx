import React, { useState, useEffect } from 'react';
import { useUser } from '@/contexts/UserContext';
import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { ShieldCheck, ShieldAlert, Zap, RefreshCw, CheckCircle2, Circle } from 'lucide-react';
import { Button } from '@/components/ui/button';

function getJitteredVolume(baseVolume: number): number {
  const variance = 0.15;
  const factor = 1 + (Math.random() * 2 - 1) * variance;
  return Math.round(baseVolume * factor);
}

function getDailyVolume(dayNumber: number, includeJitter = true): number {
  let base: number;
  if (dayNumber <= 14) {
    base = Math.round(2 + (dayNumber - 1) * (18/13));
  } else if (dayNumber <= 45) {
    const progress = (dayNumber - 14) / 31;
    base = Math.round(20 + Math.pow(progress, 1.5) * 130);
  } else {
    base = Math.min(500, Math.round(150 + (dayNumber - 45) * 2.5));
  }
  return includeJitter ? getJitteredVolume(base) : base;
}

export default function Guardian() {
  const { userData } = useUser();
  const [daysSince, setDaysSince] = useState(1);
  const [stage, setStage] = useState(1);
  const [todayVolume, setTodayVolume] = useState(0);
  const [projectionData, setProjectionData] = useState<any[]>([]);

  const recalculateData = () => {
    const start = userData.warmupStartDate ? new Date(userData.warmupStartDate) : new Date();
    const today = new Date();
    const ds = Math.floor((today.getTime() - start.getTime()) / (1000 * 3600 * 24)) + 1;
    setDaysSince(ds);
    
    if (ds <= 14) setStage(1);
    else if (ds <= 45) setStage(2);
    else setStage(3);

    setTodayVolume(getDailyVolume(ds));

    const pData = [];
    for(let i = 0; i < 30; i++) {
      const d = ds + i;
      pData.push({
        day: `Day ${d}`,
        projected: getDailyVolume(d, false),
        jitter: getDailyVolume(d, true)
      });
    }
    setProjectionData(pData);
  };

  useEffect(() => {
    recalculateData();
  }, [userData.warmupStartDate]);

  const stages = [
    { num: 1, name: 'Newborn', range: 'Day 1-14', color: 'text-primary', border: 'border-primary', bg: 'bg-primary' },
    { num: 2, name: 'Growth', range: 'Day 15-45', color: 'text-accent', border: 'border-accent', bg: 'bg-accent' },
    { num: 3, name: 'Veteran', range: 'Day 45+', color: 'text-green-400', border: 'border-green-400', bg: 'bg-green-400' },
  ];

  const stageRequirements = {
    1: [
      { text: 'SPF Record Configured', done: true },
      { text: 'DKIM Signature Valid', done: true },
      { text: 'DMARC Policy Enforced', done: true },
      { text: 'Custom Tracking Domain', done: false },
    ],
    2: [
      { text: 'Bounce Rate < 5%', done: true },
      { text: 'Reply Rate Tracking', done: false },
      { text: 'Unsubscribe Flow Active', done: true },
    ],
    3: [
      { text: 'Reputation Monitoring', done: false },
      { text: 'Feedback Loop Registered', done: false },
    ]
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-[Syne] font-bold gradient-text">AI Guardian Mentor</h1>
        <p className="text-muted-foreground mt-1">Adaptive warm-up protocol and deliverability monitoring.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {stages.map((s) => {
          const isActive = stage === s.num;
          const isPast = stage > s.num;
          return (
            <div 
              key={s.num} 
              className={`glass-card p-4 rounded-xl border transition-all duration-300 ${
                isActive ? `border-opacity-50 ${s.border} shadow-[0_0_20px_rgba(79,142,247,0.15)]` : 'border-border opacity-60'
              }`}
            >
              <div className="flex justify-between items-center mb-2">
                <span className={`text-xs font-mono uppercase ${isActive ? s.color : 'text-muted-foreground'}`}>Stage {s.num}</span>
                {isPast ? <ShieldCheck size={16} className="text-green-400" /> : 
                 isActive ? <Zap size={16} className={`${s.color} animate-pulse`} /> : 
                 <ShieldAlert size={16} className="text-muted-foreground" />}
              </div>
              <h3 className={`text-xl font-bold ${isActive ? 'text-foreground' : 'text-muted-foreground'}`}>{s.name}</h3>
              <p className="text-xs font-mono text-muted-foreground mt-1">{s.range}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass-card p-6 xl:col-span-1 border-primary/20 flex flex-col relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 p-32 bg-primary/5 rounded-full blur-[80px] pointer-events-none" />
          
          <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
            <Zap className="text-primary w-5 h-5" /> 
            Today's Directive
          </h2>
          
          <div className="flex-1 flex flex-col justify-center items-center py-8">
            <p className="text-sm text-muted-foreground font-mono mb-2 uppercase">Day {daysSince} Protocol</p>
            <div className="text-7xl font-bold font-mono text-primary drop-shadow-[0_0_15px_rgba(79,142,247,0.5)]">
              {todayVolume}
            </div>
            <p className="text-sm text-muted-foreground mt-4">Emails Recommended</p>
          </div>
          
          <Button 
            variant="outline" 
            className="w-full mt-4 border-primary/30 text-primary hover:bg-primary/10 transition-all"
            onClick={recalculateData}
            data-testid="btn-refresh-jitter"
          >
            <RefreshCw size={14} className="mr-2" /> Recalculate Jitter Algorithm
          </Button>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass-card p-6 xl:col-span-2"
        >
          <h2 className="text-lg font-semibold mb-6">30-Day Projection Trajectory</h2>
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={projectionData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorJitter" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#A259FF" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#A259FF" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#222" vertical={false} />
                <XAxis dataKey="day" stroke="#8896B0" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#8896B0" fontSize={10} tickLine={false} axisLine={false} />
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: '#111620', borderColor: '#A259FF', borderRadius: '8px' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Area type="monotone" dataKey="projected" stroke="#4F8EF7" strokeWidth={2} fill="none" strokeDasharray="5 5" />
                <Area type="monotone" dataKey="jitter" stroke="#A259FF" strokeWidth={2} fillOpacity={1} fill="url(#colorJitter)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center gap-4 mt-4 justify-center text-xs font-mono text-muted-foreground">
            <div className="flex items-center gap-1"><div className="w-3 h-0.5 bg-primary border-t-2 border-dashed border-primary" /> Base Projection</div>
            <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-sm bg-accent/30 border border-accent" /> Jittered Target</div>
          </div>
        </motion.div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-6"
      >
        <h2 className="text-lg font-semibold mb-6">Stage {stage} Technical Checklist</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {stageRequirements[stage as 1|2|3].map((req, i) => (
            <div key={i} className={`flex items-center gap-3 p-4 rounded-lg border ${req.done ? 'bg-green-500/5 border-green-500/20' : 'bg-background/50 border-border'}`}>
              {req.done ? <CheckCircle2 className="text-green-400 w-5 h-5" /> : <Circle className="text-muted-foreground w-5 h-5" />}
              <span className={`text-sm ${req.done ? 'text-foreground' : 'text-muted-foreground'}`}>{req.text}</span>
            </div>
          ))}
        </div>
      </motion.div>

    </div>
  );
}
