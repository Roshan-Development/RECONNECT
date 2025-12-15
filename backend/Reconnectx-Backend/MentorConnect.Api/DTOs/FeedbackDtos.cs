// DTOs/FeedbackDtos.cs
namespace MentorConnect.Api.DTOs;

public class CreateMenteeToMentorFeedbackRequest
{
    public Guid BookingId { get; set; }
    public int Rating { get; set; }
    public string Comment { get; set; } = string.Empty;
}

public class CreateMentorToMenteeFeedbackRequest
{
    public Guid BookingId { get; set; }
    public int? Rating { get; set; }
    public string Comment { get; set; } = string.Empty;
}

public class FeedbackDto
{
    public Guid Id { get; set; }
    public Guid BookingId { get; set; }
    public Guid FromUserId { get; set; }
    public string FromUserName { get; set; } = string.Empty;
    public Guid ToUserId { get; set; }
    public string ToUserName { get; set; } = string.Empty;
    public string RoleOfAuthor { get; set; } = string.Empty;
    public int? Rating { get; set; }
    public string Comment { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}