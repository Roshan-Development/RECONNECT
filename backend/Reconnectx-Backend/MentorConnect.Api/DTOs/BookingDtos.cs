namespace MentorConnect.Api.DTOs;

public class CreateBookingRequest
{
    public Guid MentorId { get; set; }
    public Guid SlotId { get; set; }
}

public class BookingDto
{
    public Guid Id { get; set; }
    public Guid MentorId { get; set; }
    public string MentorName { get; set; } = string.Empty;
    public string? MentorProfileImage { get; set; }
    public Guid MenteeId { get; set; }
    public string MenteeName { get; set; } = string.Empty;
    public string? MenteeProfileImage { get; set; }
    public Guid SlotId { get; set; }
    public DateTime StartTime { get; set; }
    public DateTime EndTime { get; set; }
    public string Status { get; set; } = string.Empty;
    public string MeetingLink { get; set; } = string.Empty;
    public int CreditsAwarded { get; set; }
    public DateTime CreatedAt { get; set; }
}
