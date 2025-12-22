import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  User, Mail, Lock, Briefcase, Award, Building2, IndianRupee,
  TrendingUp, FileText, Linkedin, Github, ArrowRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { ImageUpload } from '@/components/ImageUpload';
import { API_BASE_URL } from '@/lib/api';
import { MobileBackButton } from '@/components/ui/MobileBackButton';

export default function SignupMentor() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    headline: '',
    expertise: '',
    company: '',
    yearsOfExperience: '',
    pricePerSession: '',
    minSalary: '',
    maxSalary: '',
    bio: '',
    linkedInUrl: '',
    githubUrl: '',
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
      const response = await fetch(`${API_BASE_URL}/auth/register/mentor`, {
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

      setSubmitted(true);
      toast.success('Application submitted successfully! We\'ll review it shortly.');
      setTimeout(() => {
        navigate('/login');
      }, 3000);
    } catch (error) {
      console.error('Registration error:', error);
      toast.error((error as Error).message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen relative overflow-hidden bg-black flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          <Card className="backdrop-blur-xl bg-white/[0.02] border border-white/10 shadow-2xl max-w-md">
            <CardContent className="pt-6 pb-8">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring" }}
                className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4"
              >
                <Award className="w-8 h-8 text-black" />
              </motion.div>
              <h2 className="text-2xl font-bold text-white mb-2">Application Submitted!</h2>
              <p className="text-white/70 mb-4">
                Thank you for applying to become a mentor. We'll review your profile and get back to you soon.
              </p>
              <p className="text-sm text-white/50">Redirecting to login...</p>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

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
          className="w-full max-w-3xl"
        >
          {/* Mobile Back Button */}
          <div className="mb-4 md:hidden">
            <MobileBackButton />
          </div>

          <Card className="backdrop-blur-xl bg-white/[0.02] border border-white/10 shadow-2xl">
            <CardHeader className="space-y-1 text-center px-4 md:px-6">
              <CardTitle className="text-2xl md:text-3xl font-bold text-white tracking-tight">Apply as a Mentor</CardTitle>
              <CardDescription className="text-white/70 text-sm md:text-base">
                Share your expertise and help others grow in their careers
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
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-white">Personal Information</h3>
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

                  <div className="space-y-2">
                    <Label htmlFor="headline" className="text-white/90 text-sm font-medium">Professional Headline</Label>
                    <div className="relative">
                      <Award className="absolute left-3 top-3 h-4 w-4 text-white/40" />
                      <Input
                        id="headline"
                        name="headline"
                        type="text"
                        placeholder="Senior Software Engineer at Google"
                        value={formData.headline}
                        onChange={handleInputChange}
                        className="pl-10 bg-white/[0.03] border-white/10 text-white placeholder:text-white/30 focus:border-white/30 focus:ring-white/20 transition-all duration-300"
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Professional Details */}
                <div className="border-t border-white/10 pt-6 space-y-4">
                  <h3 className="text-lg font-semibold text-white">Professional Details</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="expertise" className="text-white/90 text-sm font-medium">Expertise</Label>
                      <div className="relative">
                        <Briefcase className="absolute left-3 top-3 h-4 w-4 text-white/40" />
                        <Input
                          id="expertise"
                          name="expertise"
                          type="text"
                          placeholder="Software Engineering, Product Management"
                          value={formData.expertise}
                          onChange={handleInputChange}
                          className="pl-10 bg-white/[0.03] border-white/10 text-white placeholder:text-white/30 focus:border-white/30 focus:ring-white/20 transition-all duration-300"
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="company" className="text-white/90 text-sm font-medium">Company</Label>
                      <div className="relative">
                        <Building2 className="absolute left-3 top-3 h-4 w-4 text-white/40" />
                        <Input
                          id="company"
                          name="company"
                          type="text"
                          placeholder="Google"
                          value={formData.company}
                          onChange={handleInputChange}
                          className="pl-10 bg-white/[0.03] border-white/10 text-white placeholder:text-white/30 focus:border-white/30 focus:ring-white/20 transition-all duration-300"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="yearsOfExperience" className="text-white/90 text-sm font-medium">Years of Experience</Label>
                      <Input
                        id="yearsOfExperience"
                        name="yearsOfExperience"
                        type="number"
                        placeholder="10"
                        value={formData.yearsOfExperience}
                        onChange={handleInputChange}
                        className="bg-white/[0.03] border-white/10 text-white placeholder:text-white/30 focus:border-white/30 focus:ring-white/20 transition-all duration-300"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="pricePerSession" className="text-white/90 text-sm font-medium">Price Per Session (₹)</Label>
                      <div className="relative">
                        <IndianRupee className="absolute left-3 top-3 h-4 w-4 text-white/40" />
                        <Input
                          id="pricePerSession"
                          name="pricePerSession"
                          type="number"
                          placeholder="500"
                          value={formData.pricePerSession}
                          onChange={handleInputChange}
                          className="pl-10 bg-white/[0.03] border-white/10 text-white placeholder:text-white/30 focus:border-white/30 focus:ring-white/20 transition-all duration-300"
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="minSalary" className="text-white/90 text-sm font-medium">Min Salary (₹)</Label>
                      <div className="relative">
                        <IndianRupee className="absolute left-3 top-3 h-4 w-4 text-white/40" />
                        <Input
                          id="minSalary"
                          name="minSalary"
                          type="number"
                          placeholder="150000"
                          value={formData.minSalary}
                          onChange={handleInputChange}
                          className="pl-10 bg-white/[0.03] border-white/10 text-white placeholder:text-white/30 focus:border-white/30 focus:ring-white/20 transition-all duration-300"
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="maxSalary" className="text-white/90 text-sm font-medium">Max Salary (₹)</Label>
                      <div className="relative">
                        <IndianRupee className="absolute left-3 top-3 h-4 w-4 text-white/40" />
                        <Input
                          id="maxSalary"
                          name="maxSalary"
                          type="number"
                          placeholder="200000"
                          value={formData.maxSalary}
                          onChange={handleInputChange}
                          className="pl-10 bg-white/[0.03] border-white/10 text-white placeholder:text-white/30 focus:border-white/30 focus:ring-white/20 transition-all duration-300"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="bio" className="text-white/90 text-sm font-medium">Bio</Label>
                    <div className="relative">
                      <FileText className="absolute left-3 top-3 h-4 w-4 text-white/40" />
                      <Textarea
                        id="bio"
                        name="bio"
                        placeholder="Tell us about your experience and what you can offer as a mentor..."
                        value={formData.bio}
                        onChange={handleInputChange}
                        className="pl-10 pt-3 min-h-[120px] bg-white/[0.03] border-white/10 text-white placeholder:text-white/30 focus:border-white/30 focus:ring-white/20 transition-all duration-300"
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Social Links */}
                <div className="border-t border-white/10 pt-6 space-y-4">
                  <h3 className="text-lg font-semibold text-white">Social Links</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="linkedInUrl" className="text-white/90 text-sm font-medium">LinkedIn URL</Label>
                      <div className="relative">
                        <Linkedin className="absolute left-3 top-3 h-4 w-4 text-white/40" />
                        <Input
                          id="linkedInUrl"
                          name="linkedInUrl"
                          type="url"
                          placeholder="https://linkedin.com/in/johndoe"
                          value={formData.linkedInUrl}
                          onChange={handleInputChange}
                          className="pl-10 bg-white/[0.03] border-white/10 text-white placeholder:text-white/30 focus:border-white/30 focus:ring-white/20 transition-all duration-300"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="githubUrl" className="text-white/90 text-sm font-medium">GitHub URL</Label>
                      <div className="relative">
                        <Github className="absolute left-3 top-3 h-4 w-4 text-white/40" />
                        <Input
                          id="githubUrl"
                          name="githubUrl"
                          type="url"
                          placeholder="https://github.com/johndoe"
                          value={formData.githubUrl}
                          onChange={handleInputChange}
                          className="pl-10 bg-white/[0.03] border-white/10 text-white placeholder:text-white/30 focus:border-white/30 focus:ring-white/20 transition-all duration-300"
                        />
                      </div>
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
                      Submitting Application...
                    </motion.div>
                  ) : (
                    <>
                      Submit Application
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
