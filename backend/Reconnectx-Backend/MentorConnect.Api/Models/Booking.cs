namespace MentorConnect.Api.Models;

public class Booking
{
    public Guid Id { get; set; }
    public Guid MentorId { get; set; }
    public Guid MenteeId { get; set; }
    public Guid SlotId { get; set; }
    public BookingStatus Status { get; set; }
    public string MeetingLink { get; set; } = string.Empty;
    public int CreditsAwarded { get; set; } = 0;
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }

    // Navigation properties
    public User Mentor { get; set; } = null!;
    public User Mentee { get; set; } = null!;
    public AvailabilitySlot Slot { get; set; } = null!;
    public ICollection<Feedback> Feedbacks { get; set; } = new List<Feedback>();
}