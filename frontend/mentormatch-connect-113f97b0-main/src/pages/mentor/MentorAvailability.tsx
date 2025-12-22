import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Calendar } from '@/components/ui/calendar';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { api } from '@/lib/api';
import { AvailabilitySlot, MentorshipProgram } from '@/types';
import { CalendarIcon, Clock, Plus, Trash2, X, Info, Sparkles, BookOpen, MessageCircle, Target, ListChecks } from 'lucide-react';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { toast } from 'sonner';
import {
  convertToUTC,
  formatDisplayDate,
  formatDisplayTime,
  isValidTimeSlot,
  isFutureDate,
  getTimezoneString,
  generateTimeOptions
} from '@/lib/dateUtils';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

interface NewSlot {
  date: Date | undefined;
  startTime: string;
  endTime: string;
}

interface NewProgram {
  title: string;
  description: string;
  durationWeeks: string;
  sessionsPerWeek: string;
  price: string;
  sessionPlan: string;
  expectations: string;
  communicationMethod: string;
}

import { ProgramScheduler } from '@/components/ProgramScheduler';
import { ProgramEnrollment } from '@/types';

function ActiveEnrollments() {
  const [enrollments, setEnrollments] = useState<ProgramEnrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEnrollment, setSelectedEnrollment] = useState<ProgramEnrollment | null>(null);

  useEffect(() => {
    fetchEnrollments();
  }, []);

  const fetchEnrollments = async () => {
    try {
      // We need an endpoint to get enrollments for my programs
      // Assuming GET /enrollments/mentor/active exists or we filter from all
      // For now, let's assume we can get them via a new endpoint or filter
      // Since we didn't create a specific "GetMyProgramEnrollments" for mentors in the plan,
      // we might need to add it or use an existing one.
      // Let's check EnrollmentController...
      // It has GetMyEnrollments (for mentee).
      // We need one for mentors.
      // Wait, the plan said "Add a way to view 'Active Enrollments'".
      // I should probably add an endpoint for this in EnrollmentController or ProgramController.
      // For now, let's mock it or assume I'll add it.
      // Actually, I'll add the endpoint in the backend next.
      // For now, let's implement the UI assuming the endpoint `GET /enrollments/mentor` exists.
      const data = await api.get<ProgramEnrollment[]>('/enrollments/mentor');
      setEnrollments(data);
    } catch (error) {
      // toast.error('Failed to load enrollments');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  if (selectedEnrollment) {
    return (
      <div className="space-y-4">
        <Button variant="outline" onClick={() => setSelectedEnrollment(null)} className="mb-4">
          ← Back to Enrollments
        </Button>
        <ProgramScheduler
          enrollmentId={selectedEnrollment.id}
          menteeName={selectedEnrollment.menteeName || 'Mentee'}
          programTitle={selectedEnrollment.programTitle || 'Program'}
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        {enrollments.length === 0 ? (
          <Card className="col-span-full bg-muted/50 border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <BookOpen className="w-12 h-12 text-muted-foreground mb-4 opacity-50" />
              <p className="text-muted-foreground">No active enrollments found.</p>
            </CardContent>
          </Card>
        ) : (
          enrollments.map((enrollment) => (
            <Card key={enrollment.id} className="cursor-pointer hover:border-primary/50 transition-all" onClick={() => setSelectedEnrollment(enrollment)}>
              <CardHeader>
                <CardTitle className="text-lg">{enrollment.programTitle}</CardTitle>
                <CardDescription>Mentee: {enrollment.menteeName}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Started: {format(new Date(enrollment.startDate), 'MMM d, yyyy')}</span>
                  <Badge variant={enrollment.status === 'Active' ? 'default' : 'secondary'}>
                    {enrollment.status}
                  </Badge>
                </div>
                <div className="mt-4">
                  <div className="flex justify-between text-xs mb-1">
                    <span>Progress</span>
                    <span>{enrollment.sessionsCompleted} / {enrollment.totalSessions} Sessions</span>
                  </div>
                  <div className="h-2 bg-secondary rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary transition-all duration-500"
                      style={{ width: `${(enrollment.sessionsCompleted / enrollment.totalSessions) * 100}%` }}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

export default function MentorAvailability() {
  // ... existing code ...
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [programs, setPrograms] = useState<MentorshipProgram[]>([]);
  const [newSlots, setNewSlots] = useState<NewSlot[]>([]);
  const [newProgram, setNewProgram] = useState<NewProgram>({
    title: '',
    description: '',
    durationWeeks: '6',
    sessionsPerWeek: '1',
    price: '',
    sessionPlan: '',
    expectations: '',
    communicationMethod: ''
  });

  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [creatingProgram, setCreatingProgram] = useState(false);
  const [showCalendar, setShowCalendar] = useState<number | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [slotsData, programsData] = await Promise.all([
        api.get<AvailabilitySlot[]>('/mentors/me/slots'),
        api.get<MentorshipProgram[]>('/mentors/me/programs')
      ]);
      setSlots(slotsData);
      setPrograms(programsData);
    } catch (error) {
      toast.error((error as Error).message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const [selectedDates, setSelectedDates] = useState<Date[] | undefined>([]);
  const [bulkStartTime, setBulkStartTime] = useState('');
  const [bulkEndTime, setBulkEndTime] = useState('');

  // --- Slot Management ---

  const handleBulkAddSlots = () => {
    if (!selectedDates?.length || !bulkStartTime || !bulkEndTime) return;

    if (!isValidTimeSlot(bulkStartTime, bulkEndTime)) {
      toast.error('End time must be after start time');
      return;
    }

    const newSlotsToAdd: NewSlot[] = selectedDates.map(date => ({
      date,
      startTime: bulkStartTime,
      endTime: bulkEndTime
    }));

    setNewSlots([...newSlots, ...newSlotsToAdd]);
    setSelectedDates([]);
    toast.success(`${newSlotsToAdd.length} slots added to pending list`);
  };

  const handleRemoveSlotRow = (index: number) => {
    setNewSlots(newSlots.filter((_, i) => i !== index));
  };

  const validateSlots = (): boolean => {
    for (let i = 0; i < newSlots.length; i++) {
      const slot = newSlots[i];

      if (!slot.date) {
        toast.error(`Slot ${i + 1}: Please select a date`);
        return false;
      }

      if (!isFutureDate(slot.date)) {
        toast.error(`Slot ${i + 1}: Date must be today or in the future`);
        return false;
      }

      if (!slot.startTime || !slot.endTime) {
        toast.error(`Slot ${i + 1}: Please enter both start and end times`);
        return false;
      }

      if (!isValidTimeSlot(slot.startTime, slot.endTime)) {
        toast.error(`Slot ${i + 1}: End time must be after start time`);
        return false;
      }
    }
    return true;
  };

  const handleCreateSlots = async () => {

    if (!validateSlots()) {
      return;
    }

    setCreating(true);
    try {
      const slotsToCreate = newSlots.map(slot => ({
        startTime: convertToUTC(slot.date!, slot.startTime),
        endTime: convertToUTC(slot.date!, slot.endTime)
      }));

      await api.post('/mentors/me/slots', slotsToCreate);
      toast.success(`${slotsToCreate.length} slot(s) created successfully!`);
      setNewSlots([]);
      fetchData();
    } catch (error) {
      toast.error((error as Error).message || 'Failed to create slots');
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteSlot = async (slotId: string) => {
    try {
      await api.delete(`/mentors/me/slots/${slotId}`);
      toast.success('Slot deleted');
      fetchData();
    } catch (error) {
      toast.error((error as Error).message || 'Failed to delete slot');
    }
  };

  // --- Program Management ---

  const handleCreateProgram = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingProgram(true);

    try {
      const payload = {
        title: newProgram.title,
        description: newProgram.description,
        durationWeeks: parseInt(newProgram.durationWeeks),
        sessionsPerWeek: parseInt(newProgram.sessionsPerWeek),
        price: parseFloat(newProgram.price),
        sessionPlan: newProgram.sessionPlan,
        expectations: newProgram.expectations,
        communicationMethod: newProgram.communicationMethod
      };

      await api.post('/mentors/me/programs', payload);
      toast.success('Mentorship program created successfully!');
      setNewProgram({
        title: '',
        description: '',
        durationWeeks: '6',
        sessionsPerWeek: '1',
        price: '',
        sessionPlan: '',
        expectations: '',
        communicationMethod: ''
      });
      fetchData();
    } catch (error) {
      toast.error((error as Error).message || 'Failed to create program');
    } finally {
      setCreatingProgram(false);
    }
  };

  const handleDeleteProgram = async (programId: string) => {
    if (!confirm('Are you sure you want to delete this program?')) return;

    try {
      await api.delete(`/mentors/me/programs/${programId}`);
      toast.success('Program deleted');
      fetchData();
    } catch (error) {
      toast.error((error as Error).message || 'Failed to delete program');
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
      <div className="space-y-8 max-w-5xl mx-auto">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Availability & Programs</h1>
          <p className="text-muted-foreground mt-2">Manage your calendar slots and long-term mentorship programs.</p>
        </div>

        {/* Timezone Info */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 rounded-lg p-3 border border-border/50">
          <Info className="h-4 w-4 text-primary" />
          <span>Your timezone: <strong>{getTimezoneString()}</strong> - Times will be converted to UTC automatically</span>
        </div>

        <Tabs defaultValue="slots" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 max-w-[400px]">
            <TabsTrigger value="slots">Single Slots</TabsTrigger>
            <TabsTrigger value="programs">Mentorship Programs</TabsTrigger>
          </TabsList>

          {/* --- SLOTS TAB --- */}
          <TabsContent value="slots" className="space-y-6">
            <Card className="border-border/50 bg-card/50 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-primary" />
                  Create Availability Slots
                </CardTitle>
                <CardDescription>
                  Select multiple dates on the calendar and apply time slots to them.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
                  {/* Left Column: Calendar */}
                  <div className="space-y-4">
                    <div className="p-4 border border-border/50 rounded-xl bg-background/50 flex justify-center">
                      <Calendar
                        mode="multiple"
                        selected={selectedDates}
                        onSelect={setSelectedDates}
                        disabled={(date) => !isFutureDate(date)}
                        className="rounded-md border shadow-sm bg-card"
                      />
                    </div>
                    <p className="text-sm text-muted-foreground text-center">
                      {selectedDates?.length || 0} date(s) selected
                    </p>
                  </div>

                  {/* Right Column: Time & Actions */}
                  <div className="space-y-6">
                    <div className="space-y-4 p-4 border border-border/50 rounded-xl bg-background/50">
                      <h3 className="font-medium flex items-center gap-2">
                        <Clock className="w-4 h-4 text-primary" />
                        Set Time
                      </h3>

                      <div className="space-y-2">
                        <Label>Start Time</Label>
                        <Select
                          value={bulkStartTime}
                          onValueChange={setBulkStartTime}
                        >
                          <SelectTrigger className="h-10">
                            <SelectValue placeholder="Select start time" />
                          </SelectTrigger>
                          <SelectContent className="max-h-[200px]">
                            {generateTimeOptions().map((time) => (
                              <SelectItem key={time.value} value={time.value}>
                                {time.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label>End Time</Label>
                        <Select
                          value={bulkEndTime}
                          onValueChange={setBulkEndTime}
                        >
                          <SelectTrigger className="h-10">
                            <SelectValue placeholder="Select end time" />
                          </SelectTrigger>
                          <SelectContent className="max-h-[200px]">
                            {generateTimeOptions().map((time) => (
                              <SelectItem key={time.value} value={time.value}>
                                {time.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <Button
                        onClick={handleBulkAddSlots}
                        className="w-full"
                        disabled={!selectedDates?.length || !bulkStartTime || !bulkEndTime}
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Add to List
                      </Button>
                    </div>

                    {/* Pending Slots List */}
                    {newSlots.length > 0 && (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <h3 className="font-medium text-sm text-muted-foreground">
                            Pending Slots ({newSlots.length})
                          </h3>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setNewSlots([])}
                            className="h-auto p-0 text-destructive hover:text-destructive/80"
                          >
                            Clear all
                          </Button>
                        </div>

                        <div className="max-h-[300px] overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                          {newSlots.map((slot, index) => (
                            <div key={index} className="flex items-center justify-between p-3 rounded-lg border border-border/50 bg-background/50 text-sm group">
                              <div>
                                <p className="font-medium">{slot.date ? format(slot.date, 'MMM d, yyyy') : ''}</p>
                                <p className="text-muted-foreground text-xs">
                                  {formatDisplayTime(convertToUTC(slot.date!, slot.startTime))} - {formatDisplayTime(convertToUTC(slot.date!, slot.endTime))}
                                </p>
                              </div>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleRemoveSlotRow(index)}
                                className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
                              >
                                <X className="h-3 w-3" />
                              </Button>
                            </div>
                          ))}
                        </div>

                        <Button
                          onClick={handleCreateSlots}
                          disabled={creating || newSlots.length === 0}
                          className="w-full"
                        >
                          {creating ? <LoadingSpinner size="sm" /> : 'Save All Slots'}
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/50 bg-card/50 shadow-sm">
              <CardHeader>
                <CardTitle>Your Slots</CardTitle>
              </CardHeader>
              <CardContent>
                {slots.length === 0 ? (
                  <div className="text-center py-12 border border-dashed border-border/50 rounded-xl bg-muted/20">
                    <CalendarIcon className="w-10 h-10 mx-auto text-muted-foreground/50 mb-3" />
                    <p className="text-muted-foreground">No slots created yet</p>
                  </div>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {slots.map((slot) => (
                      <div
                        key={slot.id}
                        className="group flex flex-col justify-between border border-border/50 rounded-xl p-4 bg-background/50 hover:bg-background hover:border-primary/20 transition-all duration-300"
                      >
                        <div className="space-y-2 mb-4">
                          <div className="flex items-center justify-between">
                            <Badge variant={slot.status === 'Available' ? 'outline' : 'secondary'} className={cn(slot.status === 'Available' && "bg-emerald-500/10 text-emerald-500 border-emerald-500/20")}>
                              {slot.status}
                            </Badge>
                            {slot.status === 'Available' && (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                                onClick={() => handleDeleteSlot(slot.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                          <div>
                            <p className="font-semibold text-lg">{formatDisplayDate(slot.startTime)}</p>
                            <p className="text-sm text-muted-foreground flex items-center gap-1.5 mt-1">
                              <Clock className="w-3.5 h-3.5" />
                              {formatDisplayTime(slot.startTime)} - {formatDisplayTime(slot.endTime)}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* --- PROGRAMS TAB --- */}
          <TabsContent value="programs" className="space-y-6">
            <Tabs defaultValue="create" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="create">Manage Programs</TabsTrigger>
                <TabsTrigger value="enrollments">Active Enrollments</TabsTrigger>
              </TabsList>

              <TabsContent value="create" className="space-y-6">
                <Card className="border-border/50 bg-card/50 shadow-sm">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-primary" />
                      Create Mentorship Program
                    </CardTitle>
                    <CardDescription>
                      Design a comprehensive mentorship journey with clear expectations and outcomes.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleCreateProgram} className="space-y-6">
                      <div className="grid gap-6 md:grid-cols-2">
                        <div className="space-y-2 md:col-span-2">
                          <Label>Program Title</Label>
                          <Input
                            placeholder="e.g., Full Stack Mastery: From Zero to Hero"
                            value={newProgram.title}
                            onChange={(e) => setNewProgram({ ...newProgram, title: e.target.value })}
                            required
                          />
                        </div>

                        <div className="space-y-2 md:col-span-2">
                          <Label>Description & Outcomes</Label>
                          <Textarea
                            placeholder="Describe what mentees will learn and achieve..."
                            className="min-h-[100px]"
                            value={newProgram.description}
                            onChange={(e) => setNewProgram({ ...newProgram, description: e.target.value })}
                            required
                          />
                        </div>

                        <div className="space-y-2 md:col-span-2">
                          <Label>Session Plan</Label>
                          <Textarea
                            placeholder="Outline the weekly schedule or topics covered..."
                            className="min-h-[100px]"
                            value={newProgram.sessionPlan}
                            onChange={(e) => setNewProgram({ ...newProgram, sessionPlan: e.target.value })}
                            required
                          />
                        </div>

                        <div className="space-y-2">
                          <Label>Expectations</Label>
                          <Textarea
                            placeholder="What do you expect from the mentee?"
                            className="min-h-[80px]"
                            value={newProgram.expectations}
                            onChange={(e) => setNewProgram({ ...newProgram, expectations: e.target.value })}
                            required
                          />
                        </div>

                        <div className="space-y-2">
                          <Label>Communication Method</Label>
                          <Input
                            placeholder="e.g., Video calls, Slack, Email"
                            value={newProgram.communicationMethod}
                            onChange={(e) => setNewProgram({ ...newProgram, communicationMethod: e.target.value })}
                            required
                          />
                        </div>

                        <div className="space-y-2">
                          <Label>Duration</Label>
                          <Select
                            value={newProgram.durationWeeks}
                            onValueChange={(val) => setNewProgram({ ...newProgram, durationWeeks: val })}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select duration" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="6">6 Weeks</SelectItem>
                              <SelectItem value="8">8 Weeks</SelectItem>
                              <SelectItem value="12">12 Weeks</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2">
                          <Label>Sessions per Week</Label>
                          <Select
                            value={newProgram.sessionsPerWeek}
                            onValueChange={(val) => setNewProgram({ ...newProgram, sessionsPerWeek: val })}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select frequency" />
                            </SelectTrigger>
                            <SelectContent>
                              {[...Array(10)].map((_, i) => (
                                <SelectItem key={i + 1} value={(i + 1).toString()}>
                                  {i + 1} Session{i > 0 ? 's' : ''} / Week
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2">
                          <Label>Total Price ($)</Label>
                          <Input
                            type="number"
                            min="0"
                            step="0.01"
                            placeholder="0.00"
                            value={newProgram.price}
                            onChange={(e) => setNewProgram({ ...newProgram, price: e.target.value })}
                            required
                          />
                        </div>
                      </div>

                      <div className="flex justify-end">
                        <Button type="submit" disabled={creatingProgram} className="min-w-[150px]">
                          {creatingProgram ? <LoadingSpinner size="sm" /> : 'Create Program'}
                        </Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>

                <div className="grid gap-4 md:grid-cols-2">
                  {programs.map((program) => (
                    <Card key={program.id} className="border-border/50 bg-card/50 hover:border-primary/30 transition-all">
                      <CardHeader className="pb-3">
                        <div className="flex justify-between items-start gap-4">
                          <div>
                            <CardTitle className="text-lg">{program.title}</CardTitle>
                            <div className="flex items-center gap-2 mt-2">
                              <Badge variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20">
                                {program.durationWeeks} Weeks
                              </Badge>
                              <Badge variant="outline">
                                {program.sessionsPerWeek} sessions/week
                              </Badge>
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-muted-foreground hover:text-destructive"
                            onClick={() => handleDeleteProgram(program.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <p className="text-sm text-muted-foreground line-clamp-3">
                          {program.description}
                        </p>

                        <div className="space-y-2 pt-2 border-t border-border/50">
                          <div className="flex items-start gap-2 text-sm text-muted-foreground">
                            <ListChecks className="w-4 h-4 mt-0.5 text-primary" />
                            <span className="line-clamp-2">{program.sessionPlan}</span>
                          </div>
                          <div className="flex items-start gap-2 text-sm text-muted-foreground">
                            <Target className="w-4 h-4 mt-0.5 text-primary" />
                            <span className="line-clamp-2">{program.expectations}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <MessageCircle className="w-4 h-4 text-primary" />
                            <span>{program.communicationMethod}</span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-4 border-t border-border/50">
                          <div className="text-sm text-muted-foreground">
                            Created {format(new Date(program.createdAt), 'MMM d, yyyy')}
                          </div>
                          <div className="font-bold text-lg">
                            ${program.price}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}

                  {programs.length === 0 && (
                    <div className="col-span-full text-center py-12 border border-dashed border-border/50 rounded-xl bg-muted/20">
                      <BookOpen className="w-10 h-10 mx-auto text-muted-foreground/50 mb-3" />
                      <p className="text-muted-foreground">No mentorship programs created yet</p>
                    </div>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="enrollments">
                <ActiveEnrollments />
              </TabsContent>
            </Tabs>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
