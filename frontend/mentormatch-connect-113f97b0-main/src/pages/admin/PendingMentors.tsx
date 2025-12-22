import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { api } from '@/lib/api';
import { User } from '@/types';
import { BarChart3, CheckCircle, Clock, TrendingUp, UserCheck, X, UsersIcon } from 'lucide-react';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';

const navItems = [
  { label: 'Dashboard', path: '/admin/dashboard', icon: <TrendingUp className="h-4 w-4" /> },
  { label: 'Pending Mentors', path: '/admin/pending-mentors', icon: <Clock className="h-4 w-4" /> },
  { label: 'All Bookings', path: '/admin/bookings', icon: <UserCheck className="h-4 w-4" /> },
  { label: 'All Feedback', path: '/admin/feedback', icon: <BarChart3 className="h-4 w-4" /> },
  { label: 'Manage Users', path: '/admin/users', icon: <UsersIcon className="h-4 w-4" /> },
];

interface PendingMentor {
  userId: string;
  fullName: string;
  email: string;
  headline: string;
  expertise: string;
  company: string;
  yearsExperience: number;
  pricePerSession: number;
  createdAt: string;
}

export default function PendingMentors() {
  const [mentors, setMentors] = useState<PendingMentor[]>([]);
  const [loading, setLoading] = useState(true);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [selectedMentor, setSelectedMentor] = useState<PendingMentor | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchPendingMentors();
  }, []);

  const fetchPendingMentors = async () => {
    try {
      const data = await api.get<PendingMentor[]>('/admin/mentors/pending');
      setMentors(data);
    } catch (error) {
      toast.error((error as Error).message || 'Failed to load pending mentors');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (mentorId: string) => {
    setProcessing(true);
    try {
      await api.post(`/admin/mentors/${mentorId}/approve`, { note: 'Approved' });
      toast.success('Mentor approved successfully!');
      fetchPendingMentors();
    } catch (error) {
      toast.error((error as Error).message || 'Failed to approve mentor');
    } finally {
      setProcessing(false);
    }
  };

  const handleRejectClick = (mentor: PendingMentor) => {
    setSelectedMentor(mentor);
    setShowRejectDialog(true);
  };

  const handleRejectConfirm = async () => {
    if (!selectedMentor) return;
    if (!rejectionReason.trim()) {
      toast.error('Please provide a reason for rejection');
      return;
    }
    setProcessing(true);
    try {
      await api.post(`/admin/mentors/${selectedMentor.userId}/reject`, { reason: rejectionReason });
      toast.success('Mentor application rejected');
      setShowRejectDialog(false);
      setRejectionReason('');
      setSelectedMentor(null);
      fetchPendingMentors();
    } catch (error) {
      toast.error((error as Error).message || 'Failed to reject mentor');
    } finally {
      setProcessing(false);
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
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Pending Mentor Applications</h1>
          <p className="text-sm md:text-base text-muted-foreground">Review and approve or reject mentor applications</p>
        </div>

        {mentors.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <CheckCircle className="h-12 w-12 text-success mx-auto mb-4" />
              <p className="text-lg font-medium mb-2">All caught up!</p>
              <p className="text-muted-foreground">No pending mentor applications to review</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {mentors.map((mentor) => (
              <Card key={mentor.userId}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle>{mentor.fullName}</CardTitle>
                      <p className="text-sm text-muted-foreground">{mentor.email}</p>
                    </div>
                    <Badge variant="secondary">Pending Review</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="text-lg font-medium mb-2">{mentor.headline}</p>
                    <div className="grid gap-3 grid-cols-2 md:grid-cols-3 text-sm">
                      <div>
                        <p className="text-muted-foreground">Company</p>
                        <p className="font-medium">{mentor.company}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Experience</p>
                        <p className="font-medium">{mentor.yearsExperience} years</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Price per Session</p>
                        <p className="font-medium">₹{mentor.pricePerSession}</p>
                      </div>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">Expertise</p>
                    <div className="flex flex-wrap gap-2">
                      {mentor.expertise.split(',').map((skill, i) => (
                        <Badge key={i} variant="secondary">
                          {skill.trim()}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-2 pt-4 border-t">
                    <Button onClick={() => handleApprove(mentor.userId)} disabled={processing}>
                      <CheckCircle className="mr-2 h-4 w-4" />
                      Approve
                    </Button>
                    <Button variant="destructive" onClick={() => handleRejectClick(mentor)} disabled={processing}>
                      <X className="mr-2 h-4 w-4" />
                      Reject
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Mentor Application</DialogTitle>
            <DialogDescription>
              Please provide a reason for rejecting {selectedMentor?.fullName}'s application
            </DialogDescription>
          </DialogHeader>
          <Textarea
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            placeholder="Reason for rejection..."
            rows={4}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRejectDialog(false)} disabled={processing}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleRejectConfirm} disabled={processing}>
              {processing ? <LoadingSpinner size="sm" /> : 'Reject Application'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
