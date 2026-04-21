import React, { useState } from 'react';
import { useUser } from '@/contexts/UserContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { motion } from 'framer-motion';
import { Save, Download, AlertTriangle, User, HardDrive, Calendar, LogOut, Mail } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { useLocation } from 'wouter';

export default function Settings() {
  const { userData, updateUserData, clearUserData } = useUser();
  const { currentUser, logout } = useAuth();
  const [, setLocation] = useLocation();
  const [userName, setUserName] = useState(userData.userName);
  const { toast } = useToast();

  const handleLogout = () => {
    logout();
    setLocation('/login');
  };

  const handleSaveProfile = () => {
    updateUserData({ userName });
    toast({
      title: "Profile Updated",
      description: "Your operator designation has been updated.",
    });
  };

  const handleResetWarmup = () => {
    if(confirm("This will reset your warm-up trajectory to Day 1. Proceed?")) {
      updateUserData({ warmupStartDate: new Date().toISOString() });
      toast({
        title: "Protocol Reset",
        description: "Warm-up trajectory reset to Day 1.",
      });
    }
  };

  const handleExportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(userData, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "inbox_guardian_export.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const handleFactoryReset = () => {
    if(confirm("CRITICAL WARNING: This will permanently delete all stored campaigns, data, and settings. Type 'CONFIRM' in the next prompt if you are sure.")) {
      const confirmation = prompt("Type CONFIRM to factory reset:");
      if (confirmation === 'CONFIRM') {
        clearUserData();
        window.location.href = '/';
      }
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div>
        <h1 className="text-3xl font-[Syne] font-bold">System Configuration</h1>
        <p className="text-muted-foreground mt-1">Manage profile parameters and system data.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Profile Settings */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 space-y-6">
          <div className="flex items-center gap-3 border-b border-border/50 pb-4">
            <User className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-semibold">Operator Profile</h2>
          </div>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-xs font-mono text-muted-foreground uppercase">Designation / Name</Label>
              <Input
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                className="bg-background/50 border-border"
              />
            </div>

            {currentUser && (
              <div className="space-y-2">
                <Label className="text-xs font-mono text-muted-foreground uppercase">Email</Label>
                <div className="flex items-center gap-2 px-3 h-10 rounded-md bg-background/30 border border-border text-sm text-muted-foreground font-mono">
                  <Mail size={14} className="text-primary/70" />
                  {currentUser.email}
                </div>
              </div>
            )}

            <Button onClick={handleSaveProfile} className="bg-primary hover:bg-primary/90 w-full" data-testid="btn-save-profile">
              <Save size={16} className="mr-2" /> Save Profile
            </Button>

            <Button onClick={handleLogout} variant="outline" className="w-full border-border hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30" data-testid="btn-logout">
              <LogOut size={16} className="mr-2" /> Sign Out
            </Button>
          </div>
        </motion.div>

        {/* Warm-up Config */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-6 space-y-6">
          <div className="flex items-center gap-3 border-b border-border/50 pb-4">
            <Calendar className="w-5 h-5 text-accent" />
            <h2 className="text-lg font-semibold">Warm-up Parameters</h2>
          </div>
          
          <div className="space-y-4">
            <div className="p-4 bg-background/30 rounded border border-border">
              <p className="text-xs font-mono text-muted-foreground uppercase mb-1">Current Epoch</p>
              <p className="font-medium text-sm">
                Started {userData.warmupStartDate ? new Date(userData.warmupStartDate).toLocaleDateString() : 'Unknown'}
              </p>
            </div>
            
            <Button onClick={handleResetWarmup} variant="outline" className="w-full border-accent/50 text-accent hover:bg-accent/10" data-testid="btn-reset-warmup">
              Reset Trajectory to Day 1
            </Button>
          </div>
        </motion.div>

        {/* Data Management */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card p-6 space-y-6 md:col-span-2">
          <div className="flex items-center gap-3 border-b border-border/50 pb-4">
            <HardDrive className="w-5 h-5 text-muted-foreground" />
            <h2 className="text-lg font-semibold">Local Storage Management</h2>
          </div>
          
          <p className="text-sm text-muted-foreground">
            All data is encrypted and stored locally in your browser. Inbox Guardian has no backend.
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            <Button onClick={handleExportData} variant="outline" className="flex-1 bg-background/50">
              <Download size={16} className="mr-2" /> Export JSON Backup
            </Button>
            <Button onClick={handleFactoryReset} variant="outline" className="flex-1 border-destructive/50 text-destructive hover:bg-destructive/10" data-testid="btn-factory-reset">
              <AlertTriangle size={16} className="mr-2" /> Factory Reset
            </Button>
          </div>
        </motion.div>

      </div>
    </div>
  );
}
