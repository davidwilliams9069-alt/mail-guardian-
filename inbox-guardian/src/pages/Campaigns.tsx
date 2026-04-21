import React, { useState } from 'react';
import { useUser, Campaign } from '@/contexts/UserContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Play, Pause, Trash2, Edit2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function Campaigns() {
  const { userData, updateUserData } = useUser();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', domain: '', targetVolume: '50' });

  const handleAddCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.domain) return;

    const newCampaign: Campaign = {
      id: Math.random().toString(36).substring(7),
      name: formData.name,
      domain: formData.domain,
      startDate: new Date().toISOString(),
      status: 'active',
      targetVolume: parseInt(formData.targetVolume) || 50,
      emailsSent: 0,
      currentStage: 1,
    };

    updateUserData({
      campaigns: [newCampaign, ...userData.campaigns],
    });
    setFormData({ name: '', domain: '', targetVolume: '50' });
    setIsDialogOpen(false);
  };

  const toggleStatus = (id: string) => {
    updateUserData({
      campaigns: userData.campaigns.map(c => 
        c.id === id 
          ? { ...c, status: c.status === 'active' ? 'paused' : 'active' } 
          : c
      )
    });
  };

  const deleteCampaign = (id: string) => {
    if(confirm('Delete this campaign?')) {
      updateUserData({
        campaigns: userData.campaigns.filter(c => c.id !== id)
      });
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-[Syne] font-bold">Campaigns</h1>
          <p className="text-muted-foreground mt-1">Manage your active warm-up and outreach operations.</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2" data-testid="btn-create-campaign">
              <Plus size={16} /> New Campaign
            </Button>
          </DialogTrigger>
          <DialogContent className="glass-card border-primary/20 sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle className="font-[Syne] text-xl gradient-text">Initialize Campaign</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAddCampaign} className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-xs font-mono text-muted-foreground uppercase">Campaign Name</Label>
                <Input 
                  id="name" 
                  value={formData.name} 
                  onChange={e => setFormData({...formData, name: e.target.value})} 
                  placeholder="e.g. Q3 Enterprise Outreach"
                  className="bg-background/50 border-border"
                  data-testid="input-campaign-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="domain" className="text-xs font-mono text-muted-foreground uppercase">Sending Domain</Label>
                <Input 
                  id="domain" 
                  value={formData.domain} 
                  onChange={e => setFormData({...formData, domain: e.target.value})} 
                  placeholder="e.g. mail.yourcompany.com"
                  className="bg-background/50 border-border"
                  data-testid="input-campaign-domain"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="volume" className="text-xs font-mono text-muted-foreground uppercase">Target Daily Volume</Label>
                <Input 
                  id="volume" 
                  type="number"
                  value={formData.targetVolume} 
                  onChange={e => setFormData({...formData, targetVolume: e.target.value})} 
                  className="bg-background/50 border-border"
                  data-testid="input-campaign-volume"
                />
              </div>
              <DialogFooter className="pt-4">
                <Button type="submit" disabled={!formData.name || !formData.domain} className="w-full bg-primary hover:bg-primary/90" data-testid="btn-submit-campaign">
                  Launch Protocol
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {userData.campaigns.length === 0 ? (
        <motion.div 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          className="flex flex-col items-center justify-center py-20 px-4 glass-card border-dashed border-2 border-border/50 text-center"
        >
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
            <AlertCircle className="w-8 h-8 text-primary" />
          </div>
          <h3 className="text-xl font-bold mb-2">No campaigns detected</h3>
          <p className="text-muted-foreground max-w-md">
            Your campaign list is empty. Start your first warm-up journey to begin building domain reputation.
          </p>
          <Button variant="outline" className="mt-6 border-primary/30 text-primary hover:bg-primary/10" onClick={() => setIsDialogOpen(true)}>
            <Plus size={16} className="mr-2" /> Initialize Now
          </Button>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <AnimatePresence>
            {userData.campaigns.map((campaign, index) => (
              <motion.div
                key={campaign.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: index * 0.05 }}
                className="glass-card p-6 flex flex-col relative group overflow-hidden"
              >
                {campaign.status === 'active' && (
                  <div className="absolute top-0 left-0 w-1 h-full bg-primary shadow-[0_0_10px_rgba(79,142,247,0.8)]" />
                )}
                {campaign.status === 'paused' && (
                  <div className="absolute top-0 left-0 w-1 h-full bg-accent" />
                )}
                
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-foreground">{campaign.name}</h3>
                    <p className="text-sm font-mono text-muted-foreground">{campaign.domain}</p>
                  </div>
                  <div className={`px-2 py-1 rounded text-xs font-mono uppercase border ${
                    campaign.status === 'active' ? 'bg-primary/10 text-primary border-primary/20' : 
                    campaign.status === 'paused' ? 'bg-accent/10 text-accent border-accent/20' :
                    'bg-muted text-muted-foreground border-border'
                  }`}>
                    {campaign.status}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 mb-6 pt-4 border-t border-border/50">
                  <div>
                    <p className="text-[10px] text-muted-foreground uppercase font-mono mb-1">Stage</p>
                    <p className="text-lg font-bold">{campaign.currentStage}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground uppercase font-mono mb-1">Target</p>
                    <p className="text-lg font-bold">{campaign.targetVolume}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground uppercase font-mono mb-1">Sent</p>
                    <p className="text-lg font-bold text-primary">{campaign.emailsSent}</p>
                  </div>
                </div>

                <div className="flex gap-2 mt-auto">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="flex-1 bg-transparent border-border hover:bg-background/50"
                    onClick={() => toggleStatus(campaign.id)}
                    data-testid={`btn-toggle-${campaign.id}`}
                  >
                    {campaign.status === 'active' ? <><Pause size={14} className="mr-2 text-accent" /> Pause</> : <><Play size={14} className="mr-2 text-primary" /> Resume</>}
                  </Button>
                  <Button variant="outline" size="sm" className="px-3 bg-transparent border-border hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30" onClick={() => deleteCampaign(campaign.id)} data-testid={`btn-delete-${campaign.id}`}>
                    <Trash2 size={14} />
                  </Button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
