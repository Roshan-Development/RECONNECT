namespace MentorConnect.Api.Models;

public class Feedback
{
    public Guid Id { get; set; }
    public Guid BookingId { get; set; }
    public Guid FromUserId { get; set; }
    public Guid ToUserId { get; set; }
    public FeedbackAuthorRole RoleOfAuthor { get; set; }
    public int? Rating { get; set; }
    public string Comment { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }

    // Navigation properties
    public Booking Booking { get; set; } = null!;
    public User FromUser { get; set; } = null!;
    public User ToUser { get; set; } = null!;
}