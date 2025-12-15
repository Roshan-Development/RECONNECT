// Models/User.cs
namespace MentorConnect.Api.Models;

public class User
{
    public Guid Id { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string? ProfileImageUrl { get; set; }
    public UserRole Role { get; set; }
    public UserStatus Status { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }

    // Navigation properties
    public MenteeProfile? MenteeProfile { get; set; }
    public MentorProfile? MentorProfile { get; set; }
    public ICollection<AvailabilitySlot> AvailabilitySlots { get; set; } = new List<AvailabilitySlot>();
    public ICollection<Booking> MenteeBookings { get; set; } = new List<Booking>();
    public ICollection<Booking> MentorBookings { get; set; } = new List<Booking>();
    public ICollection<Notification> Notifications { get; set; } = new List<Notification>();
    public ICollection<Feedback> FeedbacksGiven { get; set; } = new List<Feedback>();
    public ICollection<Feedback> FeedbacksReceived { get; set; } = new List<Feedback>();
    public ICollection<AdminAction> AdminActionsPerformed { get; set; } = new List<AdminAction>();
    public ICollection<AdminAction> AdminActionsReceived { get; set; } = new List<AdminAction>();
}