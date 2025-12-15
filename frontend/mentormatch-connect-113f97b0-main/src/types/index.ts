export type UserRole = 'Mentee' | 'Mentor' | 'Admin';
export type UserStatus = 'Active' | 'Pending' | 'Rejected';
export type BookingStatus = 'Upcoming' | 'Completed' | 'Cancelled';
export type SlotStatus = 'Available' | 'Booked';

export interface User {
  userId: string;
  fullName: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  profileImageUrl?: string;
}

export interface AuthResponse {
  token: string;
  userId: string;
  fullName: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  profileImageUrl?: string;
}

export interface MenteeProfile {
  id: string;
  userId: string;
  currentRole: string;
  targetRole: string;
  targetCompany: string;
  goals: string;
  credits: number;
}

export interface MentorProfile {
  id: string;
  userId: string;
  headline: string;
  expertiseCsv: string;
  company: string;
  yearsExperience: number;
  pricePerSession: number;
  isApproved: boolean;
  age?: number;
  minSalary?: number;
  maxSalary?: number;
  bio?: string;
  linkedInUrl?: string;
  gitHubUrl?: string;
}

export interface MentorListItem {
  mentorId: string;
  name: string;
  profileImageUrl?: string;
  headline: string;
  skills: string[];
  company: string;
  yearsExperience: number;
  pricePerSession: number;
  averageRating: number;
  totalRatings: number;
  age?: number;
  minSalary?: number;
  maxSalary?: number;
  bio?: string;
  linkedInUrl?: string;
  gitHubUrl?: string;
}

export interface AvailabilitySlot {
  id: string;
  mentorId: string;
  startTime: string;
  endTime: string;
  status: SlotStatus;
}

export interface Booking {
  id: string;
  mentorId: string;
  mentorName: string;
  menteeId: string;
  menteeName: string;
  slotId: string;
  startTime: string;
  endTime: string;
  status: BookingStatus;
  meetingLink: string;
  createdAt: string;
  mentorProfileImage?: string;
  menteeProfileImage?: string;
}

export interface Feedback {
  id: string;
  bookingId: string;
  fromUserId: string;
  fromUserName: string;
  toUserId: string;
  toUserName: string;
  roleOfAuthor: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  type: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface PlatformStats {
  totalMentees: number;
  totalMentors: number;
  activeMentors: number;
  pendingMentors: number;
  rejectedMentors: number;
  totalBookings: number;
  completedBookings: number;
}

export interface MentorshipProgram {
  id: string;
  mentorId: string;
  title: string;
  description: string;
  durationWeeks: number;
  sessionsPerWeek: number;
  price: number;
  sessionPlan: string;
  expectations: string;
  communicationMethod: string;
  isActive: boolean;
  createdAt: string;
  mentorName?: string;
  mentorHeadline?: string;
  mentorProfileImage?: string;
}

export interface ProgramEnrollment {
  id: string;
  programId: string;
  menteeId: string;
  startDate: string;
  status: 'Active' | 'Completed' | 'Cancelled';
  sessionsCompleted: number;
  totalSessions: number;
  programTitle?: string;
  mentorName?: string;
  menteeName?: string;
}

export interface ProgramSession {
  id: string;
  enrollmentId: string;
  scheduledTime: string;
  durationMinutes: number;
  status: 'Scheduled' | 'Completed' | 'Cancelled' | 'Missed';
  meetingLink?: string;
  notes?: string;
}
