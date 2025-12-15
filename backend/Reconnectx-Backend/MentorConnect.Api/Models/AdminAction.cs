// Models/AdminAction.cs
namespace MentorConnect.Api.Models;

public class AdminAction
{
    public Guid Id { get; set; }
    public Guid AdminId { get; set; }
    public Guid TargetUserId { get; set; }
    public AdminActionType ActionType { get; set; }
    public string? Reason { get; set; }
    public DateTime CreatedAt { get; set; }

    // Navigation properties
    public User Admin { get; set; } = null!;
    public User TargetUser { get; set; } = null!;
}
