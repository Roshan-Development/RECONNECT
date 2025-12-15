import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, LogIn, ChevronRight, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { WelcomeAnimation } from '@/components/WelcomeAnimation';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showWelcome, setShowWelcome] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);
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
    <div className="min-h-screen relative overflow-hidden bg-black flex items-center justify-center">
      <AnimatePresence>
        {showWelcome && user && (
          <WelcomeAnimation
            role={user.role}
            name={user.fullName}
            onComplete={handleAnimationComplete}
          />
        )}
      </AnimatePresence>

      {/* Dynamic Grid Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
        <motion.div
          className="absolute inset-0 bg-[radial-gradient(circle_800px_at_50%_200px,#ffffff0f,transparent)]"
          animate={{
            opacity: [0.3, 0.5, 0.3],
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
        {/* Floating Particles */}
        {[...Array(15)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-white/20 rounded-full"
            initial={{
              x: Math.random() * window.innerWidth,
              y: Math.random() * window.innerHeight,
            }}
            animate={{
              y: [null, Math.random() * -100],
              opacity: [0, 0.8, 0],
            }}
            transition={{
              duration: Math.random() * 5 + 5,
              repeat: Infinity,
              ease: "linear",
              delay: Math.random() * 5,
            }}
          />
        ))}
      </div>

      {/* Main Content */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-md relative z-10 p-4"
      >
        <Card className="backdrop-blur-2xl bg-black/40 border border-white/10 shadow-[0_0_50px_-12px_rgba(255,255,255,0.1)] overflow-hidden">
          {/* Animated Border Gradient */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent translate-x-[-100%] animate-[shimmer_2s_infinite]" />

          <CardHeader className="space-y-1 text-center pb-8">
            <motion.div
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="flex justify-center mb-4"
            >
              <div className="p-3 rounded-full bg-white/5 border border-white/10 shadow-inner">
                <Zap className="w-6 h-6 text-white" />
              </div>
            </motion.div>
            <CardTitle className="text-3xl font-bold text-white tracking-tight">System Access</CardTitle>
            <CardDescription className="text-white/50">
              Initialize session to continue
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-white/70 text-xs uppercase tracking-wider font-semibold ml-1">
                  Identity
                </Label>
                <motion.div
                  animate={focusedField === 'email' ? { scale: 1.02 } : { scale: 1 }}
                  className="relative group"
                >
                  <div className={`absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-lg blur opacity-0 transition-opacity duration-500 ${focusedField === 'email' ? 'opacity-100' : ''}`} />
                  <div className="relative">
                    <Mail className={`absolute left-3 top-3 h-4 w-4 transition-colors duration-300 ${focusedField === 'email' ? 'text-white' : 'text-white/40'}`} />
                    <Input
                      id="email"
                      type="email"
                      placeholder="name@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      onFocus={() => setFocusedField('email')}
                      onBlur={() => setFocusedField(null)}
                      className="pl-10 bg-black/50 border-white/10 text-white placeholder:text-white/20 focus:border-white/30 focus:ring-0 transition-all duration-300 h-11"
                      required
                    />
                  </div>
                </motion.div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-white/70 text-xs uppercase tracking-wider font-semibold ml-1">
                  Security Key
                </Label>
                <motion.div
                  animate={focusedField === 'password' ? { scale: 1.02 } : { scale: 1 }}
                  className="relative group"
                >
                  <div className={`absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-lg blur opacity-0 transition-opacity duration-500 ${focusedField === 'password' ? 'opacity-100' : ''}`} />
                  <div className="relative">
                    <Lock className={`absolute left-3 top-3 h-4 w-4 transition-colors duration-300 ${focusedField === 'password' ? 'text-white' : 'text-white/40'}`} />
                    <Input
                      id="password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onFocus={() => setFocusedField('password')}
                      onBlur={() => setFocusedField(null)}
                      className="pl-10 bg-black/50 border-white/10 text-white placeholder:text-white/20 focus:border-white/30 focus:ring-0 transition-all duration-300 h-11"
                      required
                    />
                  </div>
                </motion.div>
              </div>

              <Button
                type="submit"
                className="w-full bg-white text-black hover:bg-white/90 font-bold h-11 relative overflow-hidden group transition-all duration-300"
                disabled={loading}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-black/10 to-transparent translate-x-[-100%] group-hover:animate-[shimmer_1s_infinite]" />
                {loading ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="flex items-center"
                  >
                    <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full mr-2" />
                    Authenticating...
                  </motion.div>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    <LogIn className="w-4 h-4" />
                    Initialize Link
                    <ChevronRight className="w-4 h-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
                  </span>
                )}
              </Button>

              <div className="text-center text-xs text-white/40 pt-4">
                New User?{' '}
                <Link to="/signup/role" className="text-white hover:text-white/80 transition-colors underline underline-offset-4 decoration-white/30 hover:decoration-white">
                  Create Access Profile
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Footer Info */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-8 flex justify-center gap-6 text-xs text-white/20"
        >
          <span className="hover:text-white/40 transition-colors cursor-pointer">v2.4.0</span>
          <span className="hover:text-white/40 transition-colors cursor-pointer">Secure Connection</span>
          <span className="hover:text-white/40 transition-colors cursor-pointer">Server: US-East</span>
        </motion.div>
      </motion.div>
    </div>
  );
}
