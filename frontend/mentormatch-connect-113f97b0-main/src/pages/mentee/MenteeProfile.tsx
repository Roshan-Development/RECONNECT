import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { api } from '@/lib/api';
import type { MenteeProfile as MenteeProfileType } from '@/types';
import { Calendar, Target, TrendingUp, Users } from 'lucide-react';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { UserAvatar } from '@/components/UserAvatar';

const navItems = [
  { label: 'Dashboard', path: '/mentee/dashboard', icon: <TrendingUp className="h-4 w-4" /> },
  { label: 'Browse Mentors', path: '/mentee/mentors', icon: <Users className="h-4 w-4" /> },
  { label: 'My Sessions', path: '/mentee/sessions', icon: <Calendar className="h-4 w-4" /> },
  { label: 'My Profile', path: '/mentee/profile', icon: <Target className="h-4 w-4" /> },
];

export default function MenteeProfile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<MenteeProfileType | null>(null);
  const [formData, setFormData] = useState({
    currentRole: '',
    targetRole: '',
    targetCompany: '',
    goals: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await api.get<MenteeProfileType>('/mentees/me/profile');
        setProfile(data);
        setFormData({
          currentRole: data.currentRole,
          targetRole: data.targetRole,
          targetCompany: data.targetCompany,
          goals: data.goals,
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
      const data = await api.put<MenteeProfileType>('/mentees/me/profile', formData);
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
            <h1 className="text-3xl font-bold">{user?.fullName}</h1>
            <p className="text-muted-foreground">Manage your mentee profile and goals</p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Profile Information</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="currentRole">Current Role</Label>
                  <Input
                    id="currentRole"
                    value={formData.currentRole}
                    onChange={(e) => setFormData({ ...formData, currentRole: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="targetRole">Target Role</Label>
                  <Input
                    id="targetRole"
                    value={formData.targetRole}
                    onChange={(e) => setFormData({ ...formData, targetRole: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="targetCompany">Target Company</Label>
                <Input
                  id="targetCompany"
                  value={formData.targetCompany}
                  onChange={(e) => setFormData({ ...formData, targetCompany: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="goals">Your Goals</Label>
                <Textarea
                  id="goals"
                  value={formData.goals}
                  onChange={(e) => setFormData({ ...formData, goals: e.target.value })}
                  rows={5}
                  required
                />
              </div>
              <Button type="submit" disabled={saving}>
                {saving ? <LoadingSpinner size="sm" /> : 'Save Changes'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
