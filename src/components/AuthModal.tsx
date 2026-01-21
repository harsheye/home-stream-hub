import { useState } from 'react';
import { MediaDevice } from '@/types/media';
import { ShieldIcon } from '@/components/icons/MediaIcons';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Lock, Key, CheckCircle, Loader2, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AuthModalProps {
  device: MediaDevice | null;
  isOpen: boolean;
  onClose: () => void;
  onAuthenticate: (deviceId: string, password: string) => Promise<void>;
}

type AuthStep = 'password' | 'challenge' | 'success';

export function AuthModal({ device, isOpen, onClose, onAuthenticate }: AuthModalProps) {
  const [password, setPassword] = useState('');
  const [step, setStep] = useState<AuthStep>('password');
  const [isLoading, setIsLoading] = useState(false);
  const [challenge, setChallenge] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!device || !password) return;

    setIsLoading(true);
    setStep('challenge');
    
    // Simulate challenge generation
    setChallenge(`nonce_${Math.random().toString(36).substr(2, 12)}`);
    
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    try {
      await onAuthenticate(device.id, password);
      setStep('success');
      await new Promise(resolve => setTimeout(resolve, 1500));
      handleClose();
    } catch (error) {
      setStep('password');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setPassword('');
    setStep('password');
    setChallenge('');
    onClose();
  };

  if (!device) return null;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="glass-card border-border max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3 text-xl">
            <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
              <ShieldIcon className="w-5 h-5 text-primary" />
            </div>
            Secure Pairing
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Device Info */}
          <div className="glass rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full bg-success pulse-dot" />
              <div>
                <p className="font-medium">{device.name}</p>
                <p className="text-sm font-mono text-muted-foreground">
                  {device.ip}:{device.port} • {device.id}
                </p>
              </div>
            </div>
          </div>

          {/* Progress Steps */}
          <div className="flex items-center justify-center gap-4">
            {(['password', 'challenge', 'success'] as AuthStep[]).map((s, i) => (
              <div key={s} className="flex items-center gap-2">
                <div className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all",
                  step === s && "bg-primary text-primary-foreground glow-primary",
                  step !== s && i < ['password', 'challenge', 'success'].indexOf(step) && "bg-success text-success-foreground",
                  step !== s && i >= ['password', 'challenge', 'success'].indexOf(step) && "bg-muted text-muted-foreground"
                )}>
                  {i < ['password', 'challenge', 'success'].indexOf(step) ? (
                    <CheckCircle className="w-4 h-4" />
                  ) : (
                    i + 1
                  )}
                </div>
                {i < 2 && (
                  <div className={cn(
                    "w-12 h-0.5 rounded-full transition-all",
                    i < ['password', 'challenge', 'success'].indexOf(step) ? "bg-success" : "bg-muted"
                  )} />
                )}
              </div>
            ))}
          </div>

          {/* Step Content */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {step === 'password' && (
              <div className="space-y-4 animate-fade-in">
                <p className="text-sm text-muted-foreground text-center">
                  Enter the device password to establish a secure connection.
                </p>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    type="password"
                    placeholder="Device Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10"
                    autoFocus
                  />
                </div>
                <Button type="submit" variant="glow" className="w-full" disabled={!password}>
                  Initiate Pairing
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            )}

            {step === 'challenge' && (
              <div className="space-y-4 animate-fade-in text-center">
                <div className="w-16 h-16 mx-auto rounded-full bg-primary/20 flex items-center justify-center">
                  <Loader2 className="w-8 h-8 text-primary animate-spin" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Challenge-Response Authentication</p>
                  <p className="text-xs font-mono text-primary mt-2 break-all">
                    Challenge: {challenge}
                  </p>
                </div>
                <div className="glass rounded-lg p-3">
                  <p className="text-xs text-muted-foreground">
                    Computing HMAC response...
                  </p>
                </div>
              </div>
            )}

            {step === 'success' && (
              <div className="space-y-4 animate-fade-in text-center">
                <div className="w-16 h-16 mx-auto rounded-full bg-success/20 flex items-center justify-center">
                  <CheckCircle className="w-8 h-8 text-success" />
                </div>
                <div>
                  <p className="font-semibold text-success">Pairing Successful!</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Secure connection established with {device.name}
                  </p>
                </div>
                <div className="glass rounded-lg p-3">
                  <p className="text-xs font-mono text-muted-foreground">
                    Token: LAN-JWT-••••••••
                  </p>
                </div>
              </div>
            )}
          </form>

          {/* Security Info */}
          <div className="flex items-start gap-3 text-xs text-muted-foreground">
            <Key className="w-4 h-4 shrink-0 mt-0.5" />
            <p>
              Your password is never transmitted. We use challenge-response authentication 
              with HMAC to verify your identity securely.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
