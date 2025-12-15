import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '@/lib/api';
import { MentorListItem, MentorshipProgram } from '@/types';
import { Calendar, Search, Star, Target, TrendingUp, Users, BookOpen, Sparkles, CheckCircle, ListChecks, MessageCircle } from 'lucide-react';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { toast } from 'sonner';
import { UserAvatar } from '@/components/UserAvatar';
import { format } from 'date-fns';

export default function BrowseMentors() {
  const [mentors, setMentors] = useState<MentorListItem[]>([]);
  const [programs, setPrograms] = useState<MentorshipProgram[]>([]);
  const [filteredMentors, setFilteredMentors] = useState<MentorListItem[]>([]);
  const [filteredPrograms, setFilteredPrograms] = useState<MentorshipProgram[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [enrollingId, setEnrollingId] = useState<string | null>(null);
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('mentors');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [mentorsData, programsData] = await Promise.all([
          api.get<MentorListItem[]>('/mentees/mentors'),
          api.get<MentorshipProgram[]>('/programs')
        ]);
        setMentors(mentorsData);
        setFilteredMentors(mentorsData);
        setPrograms(programsData);
        setFilteredPrograms(programsData);
      } catch (error) {
        toast.error((error as Error).message || 'Failed to load data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    const term = searchTerm.toLowerCase();

    // Filter Mentors
    const filteredM = mentors.filter(
      (mentor) =>
        mentor.name.toLowerCase().includes(term) ||
        mentor.headline.toLowerCase().includes(term) ||
        mentor.skills.some((skill) => skill.toLowerCase().includes(term))
    );
    setFilteredMentors(filteredM);

    // Filter Programs
    const filteredP = programs.filter(
      (program) =>
        program.title.toLowerCase().includes(term) ||
        program.description.toLowerCase().includes(term) ||
        program.mentorName?.toLowerCase().includes(term) ||
        program.mentorHeadline?.toLowerCase().includes(term)
    );
    setFilteredPrograms(filteredP);

  }, [searchTerm, mentors, programs]);

  const handleEnroll = async (programId: string) => {
    setEnrollingId(programId);
    try {
      await api.post(`/enrollments/${programId}`, {});
      toast.success('Successfully enrolled in program!');
      navigate('/mentee/progress');
    } catch (error) {
      toast.error((error as Error).message || 'Failed to enroll in program');
    } finally {
      setEnrollingId(null);
    }
  };

  const handleSearch = async () => {
    if (!searchTerm.trim()) return;

    try {
      await api.post('/search/history', { query: searchTerm });
      toast.success('Search saved to history');
    } catch (error) {
      console.error('Failed to save search history:', error);
      // Don't show error to user as this is a background action
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8 max-w-6xl mx-auto">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Find Your Path</h1>
          <p className="text-muted-foreground mt-2">Connect with expert mentors or join structured learning programs.</p>
        </div>

        <div className="relative max-w-2xl flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search mentors, skills, or programs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 h-12 text-lg"
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
          </div>
          <Button onClick={handleSearch} size="lg" className="h-12 px-8">
            Search
          </Button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        ) : (
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <div className="hidden" id="debug-program-count">{filteredPrograms.length}</div>
            <div className="hidden" id="debug-active-tab">{activeTab}</div>
            <TabsList className="grid w-full grid-cols-2 max-w-[400px]">
              <TabsTrigger value="mentors" className="gap-2" onClick={() => setActiveTab('mentors')}>
                <Users className="w-4 h-4" />
                Mentors
              </TabsTrigger>
              <TabsTrigger value="programs" className="gap-2" onClick={() => setActiveTab('programs')}>
                <Sparkles className="w-4 h-4" />
                Programs
              </TabsTrigger>
            </TabsList>

            <TabsContent value="mentors" className="space-y-6">
              {filteredMentors.length === 0 ? (
                <div className="text-center py-12 border border-dashed border-border/50 rounded-xl bg-muted/20">
                  <Users className="w-10 h-10 mx-auto text-muted-foreground/50 mb-3" />
                  <p className="text-muted-foreground">No mentors found matching your search</p>
                </div>
              ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {filteredMentors.map((mentor) => (
                    <Card key={mentor.mentorId} className="group transition-all duration-300 hover:shadow-xl hover:scale-[1.02] hover:border-primary/20">
                      <CardHeader>
                        <div className="flex items-start gap-4">
                          <UserAvatar src={mentor.profileImageUrl} alt={mentor.name} size="lg" />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between">
                              <div>
                                <CardTitle className="mb-1 truncate">{mentor.name}</CardTitle>
                                <p className="text-sm text-muted-foreground line-clamp-1">{mentor.headline}</p>
                              </div>
                              {mentor.totalRatings > 0 && (
                                <div className="flex items-center gap-1 rounded-lg bg-yellow-500/10 px-2 py-1">
                                  <Star className="h-3.5 w-3.5 fill-yellow-500 text-yellow-500" />
                                  <span className="text-xs font-semibold text-yellow-600 dark:text-yellow-400">{mentor.averageRating.toFixed(1)}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div>
                          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">Expertise</p>
                          <div className="flex flex-wrap gap-2">
                            {mentor.skills.slice(0, 4).map((skill) => (
                              <Badge key={skill} variant="secondary" className="bg-secondary/50">
                                {skill}
                              </Badge>
                            ))}
                            {mentor.skills.length > 4 && (
                              <Badge variant="secondary" className="bg-secondary/50">+{mentor.skills.length - 4}</Badge>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-sm pt-2">
                          <span className="text-muted-foreground flex items-center gap-1">
                            <Target className="w-3.5 h-3.5" />
                            {mentor.yearsExperience}y exp
                          </span>
                          <span className="text-muted-foreground truncate max-w-[120px]">{mentor.company}</span>
                        </div>
                        <div className="flex items-center justify-between pt-4 border-t border-border/50">
                          <span className="text-lg font-bold">₹{mentor.pricePerSession}<span className="text-sm font-normal text-muted-foreground">/session</span></span>
                          <Button asChild size="sm">
                            <Link to={`/mentee/mentors/${mentor.mentorId}`}>View Profile</Link>
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="programs" className="space-y-6">
              {filteredPrograms.length === 0 ? (
                <div className="text-center py-12 border border-dashed border-border/50 rounded-xl bg-muted/20">
                  <BookOpen className="w-10 h-10 mx-auto text-muted-foreground/50 mb-3" />
                  <p className="text-muted-foreground">No mentorship programs found matching your search</p>
                </div>
              ) : (
                <div className="grid gap-6 md:grid-cols-2">
                  {filteredPrograms.map((program) => (
                    <Card key={program.id} className="group flex flex-col transition-all duration-300 hover:shadow-xl hover:border-primary/30">
                      <CardHeader className="pb-4">
                        <div className="flex justify-between items-start gap-4">
                          <div className="space-y-1">
                            <CardTitle className="text-xl group-hover:text-primary transition-colors">{program.title}</CardTitle>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <UserAvatar src={program.mentorProfileImage} alt={program.mentorName || ''} size="sm" className="w-5 h-5" />
                              <span>by {program.mentorName}</span>
                            </div>
                          </div>
                          <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20">
                            {program.durationWeeks} Weeks
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="flex-1 flex flex-col gap-4">
                        <p className="text-muted-foreground line-clamp-3">
                          {program.description}
                        </p>

                        <div className="space-y-2 pt-2 border-t border-border/50">
                          {program.sessionPlan && (
                            <div className="flex items-start gap-2 text-sm text-muted-foreground">
                              <ListChecks className="w-4 h-4 mt-0.5 text-primary" />
                              <span className="line-clamp-2">{program.sessionPlan}</span>
                            </div>
                          )}
                          {program.expectations && (
                            <div className="flex items-start gap-2 text-sm text-muted-foreground">
                              <Target className="w-4 h-4 mt-0.5 text-primary" />
                              <span className="line-clamp-2">{program.expectations}</span>
                            </div>
                          )}
                          {program.communicationMethod && (
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <MessageCircle className="w-4 h-4 text-primary" />
                              <span>{program.communicationMethod}</span>
                            </div>
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-4 py-4 border-y border-border/50 mt-auto">
                          <div className="flex flex-col gap-1">
                            <span className="text-xs text-muted-foreground uppercase tracking-wider">Frequency</span>
                            <span className="font-medium flex items-center gap-1.5">
                              <Calendar className="w-4 h-4 text-primary" />
                              {program.sessionsPerWeek} sessions/week
                            </span>
                          </div>
                          <div className="flex flex-col gap-1">
                            <span className="text-xs text-muted-foreground uppercase tracking-wider">Total Price</span>
                            <span className="font-medium flex items-center gap-1.5">
                              <span className="text-lg font-bold">${program.price}</span>
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-2">
                          <span className="text-xs text-muted-foreground">
                            Posted {format(new Date(program.createdAt), 'MMM d, yyyy')}
                          </span>
                          <Button
                            onClick={() => handleEnroll(program.id)}
                            disabled={enrollingId === program.id}
                            className="gap-2"
                          >
                            {enrollingId === program.id ? <LoadingSpinner size="sm" /> : (
                              <>
                                <CheckCircle className="w-4 h-4" />
                                Enroll Now
                              </>
                            )}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        )}
      </div>
    </DashboardLayout>
  );
}
