import React from 'react';
import { Link, useLocation } from 'wouter';
import { LayoutDashboard, Send, Shield, PenLine, Settings, User } from 'lucide-react';
import { useUser } from '@/contexts/UserContext';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ARIAChatBot } from '@/components/ARIAChatBot';

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { userData } = useUser();

  const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/campaigns', label: 'Campaigns', icon: Send },
    { href: '/guardian', label: 'AI Guardian', icon: Shield },
    { href: '/architect', label: 'Email Architect', icon: PenLine },
    { href: '/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden selection:bg-primary/30">
      {/* Sidebar */}
      <aside className="w-[280px] h-full flex-shrink-0 flex flex-col border-r border-sidebar-border bg-sidebar/80 backdrop-blur-xl relative z-10">
        <div className="p-6">
          <h1 className="text-2xl font-[Syne] font-bold tracking-tight gradient-text">
            INBOX GUARDIAN
          </h1>
          <p className="text-[10px] text-muted-foreground font-mono mt-1 tracking-widest">
            // DELIVERABILITY SUITE v2.0
          </p>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4">
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href}>
                <div
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition-all duration-200 border border-transparent ${
                    isActive
                      ? 'bg-primary/10 border-l-primary border-l-2 text-foreground shadow-[0_0_20px_rgba(79,142,247,0.15)]'
                      : 'text-muted-foreground hover:bg-sidebar-accent/10 hover:text-foreground'
                  }`}
                  data-testid={`nav-${item.label.toLowerCase().replace(' ', '-')}`}
                >
                  <item.icon className={`w-5 h-5 ${isActive ? 'text-primary' : 'opacity-70'}`} />
                  <span className="font-medium text-sm">{item.label}</span>
                </div>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 mt-auto border-t border-sidebar-border">
          <div className="flex items-center gap-3 px-2">
            <Avatar className="h-10 w-10 border border-primary/30 bg-card">
              <AvatarFallback className="bg-primary/20 text-primary">
                {userData.userName?.charAt(0).toUpperCase() || <User size={16} />}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
              <span className="text-sm font-medium text-foreground">{userData.userName || 'Operator'}</span>
              <span className="text-xs text-muted-foreground font-mono">System Active</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 relative overflow-y-auto overflow-x-hidden bg-background/50">
        {/* Subtle background glow */}
        <div className="absolute top-[-20%] right-[-10%] w-[50%] h-[50%] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[-20%] left-[-10%] w-[50%] h-[50%] bg-accent/5 rounded-full blur-[120px] pointer-events-none" />
        
        <div className="relative z-10 h-full p-8">
          {children}
        </div>
      </main>

      <ARIAChatBot />
    </div>
  );
}
