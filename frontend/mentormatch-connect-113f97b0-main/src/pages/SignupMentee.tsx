import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, Mail, Lock, Briefcase, Target, Building2, FileText, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { ImageUpload } from '@/components/ImageUpload';
import { useAuth } from '@/contexts/AuthContext';
import { API_BASE_URL } from '@/lib/api';
import { MobileBackButton } from '@/components/ui/MobileBackButton';

export default function SignupMentee() {
  const navigate = useNavigate();
  const { setAuth } = useAuth();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    currentRole: '',
    targetRole: '',
    targetCompany: '',
    goals: '',
    profileImage: '',
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (base64Image: string) => {
    setFormData((prev) => ({ ...prev, profileImage: base64Image }));
  };

  // Helper to convert base64 to file
  const base64ToFile = (dataurl: string, filename: string) => {
    const arr = dataurl.split(',');
    const mime = arr[0].match(/:(.*?);/)?.[1] || 'image/png';
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new File([u8arr], filename, { type: mime });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/auth/register/mentee`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || data.error || 'Registration failed');
      }

      setAuth(data);
      toast.success('Registration successful! Welcome to MentorConnect!');
      navigate('/mentee/dashboard');
    } catch (error) {
      console.error('Registration error:', error);
      toast.error((error as Error).message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-black">
      {/* Subtle Animated Background Shapes */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute top-20 left-10 w-64 h-64 rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(255,255,255,0.03) 0%, transparent 70%)',
          }}
          animate={{
            x: [0, 50, 0],
            y: [0, 30, 0],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
        <motion.div
          className="absolute bottom-20 right-10 w-96 h-96 rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(255,255,255,0.02) 0%, transparent 70%)',
          }}
          animate={{
            x: [0, -30, 0],
            y: [0, -50, 0],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      </div>

      {/* Content */}
      <div className="relative z-10 min-h-screen flex items-center justify-center p-4 py-8 md:py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="w-full max-w-2xl"
        >
          {/* Mobile Back Button */}
          <div className="mb-4 md:hidden">
            <MobileBackButton />
          </div>

          <Card className="backdrop-blur-xl bg-white/[0.02] border border-white/10 shadow-2xl">
            <CardHeader className="space-y-1 text-center px-4 md:px-6">
              <CardTitle className="text-2xl md:text-3xl font-bold text-white tracking-tight">Join as a Mentee</CardTitle>
              <CardDescription className="text-white/70 text-sm md:text-base">
                Create your profile and start your growth journey
              </CardDescription>
            </CardHeader>
            <CardContent className="px-4 md:px-6">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Profile Image */}
                <div className="flex justify-center">
                  <ImageUpload
                    onChange={handleImageChange}
                    value={formData.profileImage}
                  />
                </div>

                {/* Personal Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="fullName" className="text-white/90 text-sm font-medium">Full Name</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-3 h-4 w-4 text-white/40" />
                      <Input
                        id="fullName"
                        name="fullName"
                        type="text"
                        placeholder="John Doe"
                        value={formData.fullName}
                        onChange={handleInputChange}
                        className="pl-10 bg-white/[0.03] border-white/10 text-white placeholder:text-white/30 focus:border-white/30 focus:ring-white/20 transition-all duration-300"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-white/90 text-sm font-medium">Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-white/40" />
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        placeholder="john@example.com"
                        value={formData.email}
                        onChange={handleInputChange}
                        className="pl-10 bg-white/[0.03] border-white/10 text-white placeholder:text-white/30 focus:border-white/30 focus:ring-white/20 transition-all duration-300"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password" className="text-white/90 text-sm font-medium">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-white/40" />
                    <Input
                      id="password"
                      name="password"
                      type="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      className="pl-10 bg-white/[0.03] border-white/10 text-white placeholder:text-white/30 focus:border-white/30 focus:ring-white/20 transition-all duration-300"
                      required
                    />
                  </div>
                </div>

                {/* Career Information */}
                <div className="border-t border-white/10 pt-6">
                  <h3 className="text-lg font-semibold text-white mb-4">Career Goals</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="currentRole" className="text-white/90 text-sm font-medium">Current Role</Label>
                      <div className="relative">
                        <Briefcase className="absolute left-3 top-3 h-4 w-4 text-white/40" />
                        <Input
                          id="currentRole"
                          name="currentRole"
                          type="text"
                          placeholder="Software Engineer"
                          value={formData.currentRole}
                          onChange={handleInputChange}
                          className="pl-10 bg-white/[0.03] border-white/10 text-white placeholder:text-white/30 focus:border-white/30 focus:ring-white/20 transition-all duration-300"
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="targetRole" className="text-white/90 text-sm font-medium">Target Role</Label>
                      <div className="relative">
                        <Target className="absolute left-3 top-3 h-4 w-4 text-white/40" />
                        <Input
                          id="targetRole"
                          name="targetRole"
                          type="text"
                          placeholder="Senior Software Engineer"
                          value={formData.targetRole}
                          onChange={handleInputChange}
                          className="pl-10 bg-white/[0.03] border-white/10 text-white placeholder:text-white/30 focus:border-white/30 focus:ring-white/20 transition-all duration-300"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 mt-4">
                    <Label htmlFor="targetCompany" className="text-white/90 text-sm font-medium">Target Company</Label>
                    <div className="relative">
                      <Building2 className="absolute left-3 top-3 h-4 w-4 text-white/40" />
                      <Input
                        id="targetCompany"
                        name="targetCompany"
                        type="text"
                        placeholder="Google, Microsoft, etc."
                        value={formData.targetCompany}
                        onChange={handleInputChange}
                        className="pl-10 bg-white/[0.03] border-white/10 text-white placeholder:text-white/30 focus:border-white/30 focus:ring-white/20 transition-all duration-300"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2 mt-4">
                    <Label htmlFor="goals" className="text-white/90 text-sm font-medium">Goals & Aspirations</Label>
                    <div className="relative">
                      <FileText className="absolute left-3 top-3 h-4 w-4 text-white/40" />
                      <Textarea
                        id="goals"
                        name="goals"
                        placeholder="What would you like to achieve with mentorship?"
                        value={formData.goals}
                        onChange={handleInputChange}
                        className="pl-10 pt-3 min-h-[100px] bg-white/[0.03] border-white/10 text-white placeholder:text-white/30 focus:border-white/30 focus:ring-white/20 transition-all duration-300"
                        required
                      />
                    </div>
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full bg-white text-black hover:bg-white/90 font-medium transition-all duration-300 transform hover:scale-[1.02]"
                  disabled={loading}
                >
                  {loading ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      className="flex items-center"
                    >
                      Creating Account...
                    </motion.div>
                  ) : (
                    <>
                      Create Account
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>

                <div className="text-center text-sm text-white/60">
                  Already have an account?{' '}
                  <a href="/login" className="text-white hover:text-white/80 transition-colors underline underline-offset-4">
                    Sign in
                  </a>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Additional Info */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="mt-6 text-center text-sm text-white/40"
          >
            By continuing, you agree to our{' '}
            <a href="#" className="text-white/60 hover:text-white/80 transition-colors underline underline-offset-4">
              Terms of Service
            </a>{' '}
            and{' '}
            <a href="#" className="text-white/60 hover:text-white/80 transition-colors underline underline-offset-4">
              Privacy Policy
            </a>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
