// Models/AvailabilitySlot.cs
namespace MentorConnect.Api.Models;

public class AvailabilitySlot
{
    public Guid Id { get; set; }
    public Guid MentorId { get; set; }
    public DateTime StartTime { get; set; }
    public DateTime EndTime { get; set; }
    public SlotStatus Status { get; set; }
    public DateTime CreatedAt { get; set; }

    // Navigation properties
    public User Mentor { get; set; } = null!;
    public Booking? Booking { get; set; }
}