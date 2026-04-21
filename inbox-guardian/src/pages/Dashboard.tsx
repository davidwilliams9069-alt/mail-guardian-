import React, { useState, useEffect } from 'react';
import { useUser } from '@/contexts/UserContext';
import { motion } from 'framer-motion';
import { ShieldAlert, Activity, CheckCircle, ArrowUpRight, Zap, Target } from 'lucide-react';
import { Link } from 'wouter';
import { LineChart, Line, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';

function getJitteredVolume(baseVolume: number): number {
  const variance = 0.15; // ±15%
  const factor = 1 + (Math.random() * 2 - 1) * variance;
  return Math.round(baseVolume * factor);
}

function getDailyVolume(dayNumber: number): number {
  let base: number;
  if (dayNumber <= 14) {
    base = Math.round(2 + (dayNumber - 1) * (18/13));
  } else if (dayNumber <= 45) {
    const progress = (dayNumber - 14) / 31;
    base = Math.round(20 + Math.pow(progress, 1.5) * 130);
  } else {
    base = Math.min(500, Math.round(150 + (dayNumber - 45) * 2.5));
  }
  return getJitteredVolume(base);
}

export default function Dashboard() {
  const { userData } = useUser();
  const [greeting, setGreeting] = useState('');
  const [chartData, setChartData] = useState<any[]>([]);
  const [todayVolume, setTodayVolume] = useState(0);
  const [stage, setStage] = useState(1);
  
  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good morning');
    else if (hour < 18) setGreeting('Good afternoon');
    else setGreeting('Good evening');

    const start = userData.warmupStartDate ? new Date(userData.warmupStartDate) : new Date();
    const today = new Date();
    const daysSince = Math.floor((today.getTime() - start.getTime()) / (1000 * 3600 * 24)) + 1;
    
    setTodayVolume(getDailyVolume(daysSince));
    
    if (daysSince <= 14) setStage(1);
    else if (daysSince <= 45) setStage(2);
    else setStage(3);

    // Generate chart data for last 14 days
    const data = [];
    for(let i = 13; i >= 0; i--) {
      const d = Math.max(1, daysSince - i);
      data.push({
        day: `Day ${d}`,
        volume: getDailyVolume(d)
      });
    }
    setChartData(data);
  }, [userData.warmupStartDate]);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 24 } }
  };

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-[Syne] font-bold">
            {greeting}, <span className="gradient-text">{userData.userName}</span>
          </h1>
          <p className="text-muted-foreground mt-1">System operational. All metrics nominal.</p>
        </div>
        <div className="flex gap-3">
          <Link href="/campaigns" className="glass-card px-4 py-2 text-sm font-medium hover:bg-primary/10 transition-colors flex items-center gap-2 border-primary/30" data-testid="btn-new-campaign">
            <Target size={16} className="text-primary"/>
            New Campaign
          </Link>
          <Link href="/architect" className="glass-card px-4 py-2 text-sm font-medium hover:bg-accent/10 transition-colors flex items-center gap-2 border-accent/30" data-testid="btn-analyze-email">
            <Zap size={16} className="text-accent"/>
            Analyze Email
          </Link>
        </div>
      </div>

      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        <motion.div variants={itemVariants} className="glass-card p-6 flex flex-col justify-between">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Activity className="w-5 h-5 text-primary" />
            </div>
            <span className="text-xs font-mono text-muted-foreground uppercase">Stage {stage}/3</span>
          </div>
          <div>
            <h3 className="text-2xl font-bold font-mono text-foreground mb-1">
              {stage === 1 ? 'Newborn' : stage === 2 ? 'Growth' : 'Veteran'}
            </h3>
            <p className="text-sm text-muted-foreground">Current Warm-up Phase</p>
          </div>
        </motion.div>

        <motion.div variants={itemVariants} className="glass-card p-6 flex flex-col justify-between border-primary/30 shadow-[0_0_15px_rgba(79,142,247,0.1)]">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-primary/20 rounded-lg">
              <ArrowUpRight className="w-5 h-5 text-primary" />
            </div>
            <span className="text-xs font-mono text-primary uppercase animate-pulse">Live</span>
          </div>
          <div>
            <h3 className="text-3xl font-bold font-mono text-primary mb-1">
              {todayVolume}
            </h3>
            <p className="text-sm text-muted-foreground">Today's Send Target</p>
          </div>
        </motion.div>

        <motion.div variants={itemVariants} className="glass-card p-6 flex flex-col justify-between">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-green-500/10 rounded-lg">
              <CheckCircle className="w-5 h-5 text-green-400" />
            </div>
            <span className="text-xs font-mono text-green-400 uppercase">Optimal</span>
          </div>
          <div>
            <h3 className="text-3xl font-bold font-mono text-foreground mb-1">
              98<span className="text-lg text-muted-foreground">/100</span>
            </h3>
            <p className="text-sm text-muted-foreground">Domain Health Score</p>
          </div>
        </motion.div>

        <motion.div variants={itemVariants} className="glass-card p-6 flex flex-col justify-between">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-accent/10 rounded-lg">
              <ShieldAlert className="w-5 h-5 text-accent" />
            </div>
            <span className="text-xs font-mono text-muted-foreground uppercase">Average</span>
          </div>
          <div>
            <h3 className="text-3xl font-bold font-mono text-foreground mb-1">
              8.4<span className="text-lg text-muted-foreground">/10</span>
            </h3>
            <p className="text-sm text-muted-foreground">Email Spam Score</p>
          </div>
        </motion.div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass-card p-6 lg:col-span-2"
        >
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-semibold">Volume Trajectory</h2>
            <span className="text-xs text-muted-foreground font-mono">Last 14 Days</span>
          </div>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <XAxis dataKey="day" stroke="#8896B0" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#8896B0" fontSize={12} tickLine={false} axisLine={false} width={40} />
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: '#111620', borderColor: '#4F8EF7', borderRadius: '8px' }}
                  itemStyle={{ color: '#4F8EF7' }}
                />
                <Line type="monotone" dataKey="volume" stroke="#4F8EF7" strokeWidth={3} dot={{ r: 4, fill: '#111620', stroke: '#4F8EF7', strokeWidth: 2 }} activeDot={{ r: 6, fill: '#4F8EF7' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="glass-card p-6"
        >
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-semibold">Recent Activity</h2>
            <Link href="/campaigns" className="text-xs text-primary hover:underline">View All</Link>
          </div>
          
          {userData.campaigns.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-[200px] text-center border border-dashed border-border rounded-xl">
              <Activity className="w-8 h-8 text-muted-foreground mb-3 opacity-50" />
              <p className="text-sm text-muted-foreground">No recent activity.</p>
              <Link href="/campaigns" className="text-xs text-primary mt-2">Start a campaign</Link>
            </div>
          ) : (
            <div className="space-y-4">
              {userData.campaigns.slice(0, 4).map((campaign, i) => (
                <div key={campaign.id} className="flex items-center gap-3 p-3 rounded-lg bg-background/30 border border-border/50">
                  <div className={`w-2 h-2 rounded-full ${campaign.status === 'active' ? 'bg-primary' : campaign.status === 'paused' ? 'bg-accent' : 'bg-muted-foreground'}`} />
                  <div className="flex-1 overflow-hidden">
                    <p className="text-sm font-medium truncate">{campaign.name}</p>
                    <p className="text-xs text-muted-foreground font-mono">{campaign.domain}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-mono text-primary">{campaign.emailsSent}</p>
                    <p className="text-[10px] text-muted-foreground uppercase">Sent</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
