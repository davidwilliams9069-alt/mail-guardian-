import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";
import { Link } from "wouter";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background p-4 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60vw] h-[60vw] max-w-[600px] max-h-[600px] bg-destructive/10 rounded-full blur-[120px] opacity-30" />
      
      <Card className="w-full max-w-md mx-4 glass-card border-destructive/30 shadow-[0_0_30px_rgba(255,92,106,0.15)] relative z-10">
        <CardContent className="pt-6">
          <div className="flex flex-col items-center text-center space-y-6">
            <div className="p-4 bg-destructive/10 rounded-full border border-destructive/20">
              <AlertCircle className="h-12 w-12 text-destructive animate-pulse" />
            </div>
            
            <div className="space-y-2">
              <h1 className="text-3xl font-[Syne] font-bold gradient-text text-destructive bg-clip-text text-transparent bg-gradient-to-br from-destructive to-accent">
                404 Sector
              </h1>
              <p className="text-sm font-mono text-muted-foreground">
                SYSTEM ERROR: Target coordinate not found in navigational database.
              </p>
            </div>

            <Link href="/" className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 border border-primary/30 bg-primary/10 text-primary shadow-sm hover:bg-primary hover:text-primary-foreground h-10 px-6 py-2 w-full mt-4">
              Return to Command Center
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
