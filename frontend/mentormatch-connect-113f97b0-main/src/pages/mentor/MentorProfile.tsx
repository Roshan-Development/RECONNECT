import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { api } from '@/lib/api';
import type { MentorProfile as MentorProfileType } from '@/types';
import { Calendar, Target, TrendingUp, Users } from 'lucide-react';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { UserAvatar } from '@/components/UserAvatar';

const navItems = [
  { label: 'Dashboard', path: '/mentor/dashboard', icon: <TrendingUp className="h-4 w-4" /> },
  { label: 'Availability', path: '/mentor/availability', icon: <Calendar className="h-4 w-4" /> },
  { label: 'My Sessions', path: '/mentor/sessions', icon: <Users className="h-4 w-4" /> },
  { label: 'My Profile', path: '/mentor/profile', icon: <Target className="h-4 w-4" /> },
];

export default function MentorProfile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<MentorProfileType | null>(null);
  const [formData, setFormData] = useState({
    headline: '',
    expertise: '',
    company: '',
    yearsExperience: 0,
    pricePerSession: 0,
    age: 0,
    minSalary: 0,
    maxSalary: 0,
    bio: '',
    linkedInUrl: '',
    gitHubUrl: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await api.get<MentorProfileType>('/mentors/me/profile');
        setProfile(data);
        setFormData({
          headline: data.headline,
          expertise: data.expertiseCsv,
          company: data.company,
          yearsExperience: data.yearsExperience,
          pricePerSession: data.pricePerSession,
          age: data.age || 0,
          minSalary: data.minSalary || 0,
          maxSalary: data.maxSalary || 0,
          bio: data.bio || '',
          linkedInUrl: data.linkedInUrl || '',
          gitHubUrl: data.gitHubUrl || '',
        });
      } catch (error) {
        toast.error((error as Error).message || 'Failed to load profile');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = await api.put<MentorProfileType>('/mentors/me/profile', formData);
      setProfile(data);
      toast.success('Profile updated successfully!');
    } catch (error) {
      toast.error((error as Error).message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center gap-4">
          <UserAvatar
            src={user?.profileImageUrl}
            alt={user?.fullName}
            size="xl"
          />
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">{user?.fullName}</h1>
            <p className="text-muted-foreground">Manage your mentor profile and expertise</p>
          </div>
        </div>

        <Card className="transition-all duration-300 hover:shadow-lg">
          <CardHeader>
            <CardTitle>Profile Information</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="headline">Headline</Label>
                <Input
                  id="headline"
                  value={formData.headline}
                  onChange={(e) => setFormData({ ...formData, headline: e.target.value })}
                  placeholder="e.g., Senior Staff Engineer at Google"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="expertise">Expertise (comma separated)</Label>
                <Input
                  id="expertise"
                  value={formData.expertise}
                  onChange={(e) => setFormData({ ...formData, expertise: e.target.value })}
                  placeholder="e.g., System Design, Python, Leadership"
                  required
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="company">Company</Label>
                  <Input
                    id="company"
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="yearsExperience">Years of Experience</Label>
                  <Input
                    id="yearsExperience"
                    type="number"
                    value={formData.yearsExperience}
                    onChange={(e) => setFormData({ ...formData, yearsExperience: parseInt(e.target.value) })}
                    required
                  />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="pricePerSession">Price per Session (₹)</Label>
                  <Input
                    id="pricePerSession"
                    type="number"
                    value={formData.pricePerSession}
                    onChange={(e) => setFormData({ ...formData, pricePerSession: parseFloat(e.target.value) })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="age">Age</Label>
                  <Input
                    id="age"
                    type="number"
                    value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: parseInt(e.target.value) })}
                  />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="minSalary">Min Salary ($)</Label>
                  <Input
                    id="minSalary"
                    type="number"
                    value={formData.minSalary}
                    onChange={(e) => setFormData({ ...formData, minSalary: parseFloat(e.target.value) })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="maxSalary">Max Salary ($)</Label>
                  <Input
                    id="maxSalary"
                    type="number"
                    value={formData.maxSalary}
                    onChange={(e) => setFormData({ ...formData, maxSalary: parseFloat(e.target.value) })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio">Bio</Label>
                <Textarea
                  id="bio"
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  rows={5}
                  placeholder="Tell us about yourself, your experience, and what you can offer to mentees..."
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="linkedInUrl">LinkedIn URL</Label>
                  <Input
                    id="linkedInUrl"
                    type="url"
                    value={formData.linkedInUrl}
                    onChange={(e) => setFormData({ ...formData, linkedInUrl: e.target.value })}
                    placeholder="https://linkedin.com/in/yourprofile"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gitHubUrl">GitHub URL</Label>
                  <Input
                    id="gitHubUrl"
                    type="url"
                    value={formData.gitHubUrl}
                    onChange={(e) => setFormData({ ...formData, gitHubUrl: e.target.value })}
                    placeholder="https://github.com/yourusername"
                  />
                </div>
              </div>

              <Button type="submit" disabled={saving} className="transition-all duration-200 hover:scale-105">
                {saving ? <LoadingSpinner size="sm" /> : 'Save Changes'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
