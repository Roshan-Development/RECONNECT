import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, ArrowRight, Sparkles, ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { WelcomeAnimation } from '@/components/WelcomeAnimation';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showWelcome, setShowWelcome] = useState(false);
  const navigate = useNavigate();
  const { login, user } = useAuth();

  useEffect(() => {
    if (user && !showWelcome) {
      if (user.role === 'Admin') {
        navigate('/admin/dashboard');
      } else if (user.role === 'Mentor') {
        navigate('/mentor/dashboard');
      } else {
        navigate('/mentee/dashboard');
      }
    }
  }, [user, navigate, showWelcome]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      await login(email, password);
      setShowWelcome(true);
    } catch (error) {
      toast.error('Invalid credentials. Please try again.');
      setLoading(false);
    }
  };

  const handleAnimationComplete = () => {
    if (user) {
      if (user.role === 'Admin') {
        navigate('/admin/dashboard');
      } else if (user.role === 'Mentor') {
        navigate('/mentor/dashboard');
      } else {
        navigate('/mentee/dashboard');
      }
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-background flex flex-col">
      <AnimatePresence>
        {showWelcome && user && (
          <WelcomeAnimation
            role={user.role}
            name={user.fullName}
            onComplete={handleAnimationComplete}
          />
        )}
      </AnimatePresence>

      {/* Mobile Back Button */}
      <div className="lg:hidden safe-area-top">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/')}
          className="m-4 flex items-center gap-1 text-zinc-400 hover:text-white active:scale-95"
        >
          <ChevronLeft className="h-5 w-5" />
          <span>Back</span>
        </Button>
      </div>

      {/* Premium Dark Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 bg-black" />
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-zinc-800/10 rounded-full blur-[100px] animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-zinc-800/10 rounded-full blur-[100px] animate-pulse delay-1000" />
      </div>

      {/* Main Content - Centered */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="w-full max-w-md relative z-10"
        >
          <Card className="backdrop-blur-xl bg-zinc-900/40 border-white/10 shadow-2xl overflow-hidden">
            <CardHeader className="space-y-3 text-center pb-6 pt-6 sm:pb-8 sm:pt-8 px-4 sm:px-6">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="flex justify-center mb-2"
              >
                <div className="p-3 rounded-2xl bg-zinc-800/50 border border-white/10 shadow-inner ring-1 ring-white/5">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
              </motion.div>
              <div className="space-y-1">
                <CardTitle className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Welcome Back</CardTitle>
                <CardDescription className="text-zinc-400 text-sm sm:text-base">
                  Enter your credentials to continue
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="pb-6 sm:pb-8 px-4 sm:px-8">
              <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-zinc-300 text-sm font-medium ml-1">
                    Email Address
                  </Label>
                  <div className="relative group">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-500 group-focus-within:text-white transition-colors duration-300" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="name@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-10 bg-black/40 border-white/10 text-white placeholder:text-zinc-600 focus:border-white/20 focus:ring-white/10 focus:bg-black/60 transition-all duration-300 h-12 sm:h-11 rounded-xl text-base"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password" className="text-zinc-300 text-sm font-medium ml-1">
                      Password
                    </Label>
                    <Link
                      to="/forgot-password"
                      className="text-xs text-zinc-400 hover:text-white transition-colors active:scale-95"
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <div className="relative group">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-500 group-focus-within:text-white transition-colors duration-300" />
                    <Input
                      id="password"
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pl-10 bg-black/40 border-white/10 text-white placeholder:text-zinc-600 focus:border-white/20 focus:ring-white/10 focus:bg-black/60 transition-all duration-300 h-12 sm:h-11 rounded-xl text-base"
                      required
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full bg-white text-black hover:bg-zinc-200 font-bold h-12 sm:h-11 rounded-xl shadow-lg shadow-white/5 transition-all duration-300 active:scale-[0.98] hover:scale-[1.02] text-base touch-target"
                  disabled={loading}
                >
                  {loading ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                      Signing in...
                    </div>
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      Sign In
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  )}
                </Button>

                <div className="text-center text-sm text-zinc-400 pt-2">
                  Don't have an account?{' '}
                  <Link
                    to="/signup/role"
                    className="text-white font-medium hover:text-zinc-300 transition-colors active:scale-95 inline-block"
                  >
                    Create an account
                  </Link>
                </div>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
