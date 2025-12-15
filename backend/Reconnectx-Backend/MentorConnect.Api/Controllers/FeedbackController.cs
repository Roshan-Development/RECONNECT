// Controllers/FeedbackController.cs
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MentorConnect.Api.Data;
using MentorConnect.Api.DTOs;
using MentorConnect.Api.Models;
using MentorConnect.Api.Services;

namespace MentorConnect.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/feedback")]
public class FeedbackController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly NotificationService _notificationService;

    public FeedbackController(AppDbContext context, NotificationService notificationService)
    {
        _context = context;
        _notificationService = notificationService;
    }

    private Guid GetCurrentUserId()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        return Guid.Parse(userIdClaim!);
    }

    private string GetCurrentUserRole()
    {
        return User.FindFirst(ClaimTypes.Role)?.Value ?? "";
    }

    [Authorize(Roles = "Mentee")]
    [HttpPost("mentee-to-mentor")]
    public async Task<IActionResult> CreateMenteeToMentorFeedback([FromBody] CreateMenteeToMentorFeedbackRequest request)
    {
        var userId = GetCurrentUserId();

        // Validate rating
        if (request.Rating < 1 || request.Rating > 5)
        {
            return BadRequest(new ErrorResponse { Error = "Rating must be between 1 and 5" });
        }

        // Find booking
        var booking = await _context.Bookings
            .Include(b => b.Slot)
            .Include(b => b.Mentor)
            .FirstOrDefaultAsync(b => b.Id == request.BookingId);

        if (booking == null)
        {
            return NotFound(new ErrorResponse { Error = "Booking not found" });
        }

        // Verify booking belongs to current mentee
        if (booking.MenteeId != userId)
        {
            return Forbid();
        }

        // Check if booking is completed or past
        if (booking.Status != BookingStatus.Completed && booking.Slot.EndTime >= DateTime.UtcNow)
        {
            return BadRequest(new ErrorResponse { Error = "Can only provide feedback for completed sessions" });
        }

        // Check if feedback already exists
        var existingFeedback = await _context.Feedbacks
            .FirstOrDefaultAsync(f => f.BookingId == request.BookingId && 
                                     f.FromUserId == userId &&
                                     f.RoleOfAuthor == FeedbackAuthorRole.Mentee);

        if (existingFeedback != null)
        {
            return BadRequest(new ErrorResponse { Error = "Feedback already submitted for this booking" });
        }

        // Create feedback
        var feedback = new Feedback
        {
            Id = Guid.NewGuid(),
            BookingId = request.BookingId,
            FromUserId = userId,
            ToUserId = booking.MentorId,
            RoleOfAuthor = FeedbackAuthorRole.Mentee,
            Rating = request.Rating,
            Comment = request.Comment,
            CreatedAt = DateTime.UtcNow
        };

        _context.Feedbacks.Add(feedback);

        // Update booking status to completed if not already
        if (booking.Status != BookingStatus.Completed)
        {
            booking.Status = BookingStatus.Completed;
            booking.UpdatedAt = DateTime.UtcNow;
        }

        await _context.SaveChangesAsync();

        // Create notification for mentor
        var mentee = await _context.Users.FindAsync(userId);
        await _notificationService.CreateFeedbackNotificationAsync(
            booking.MentorId,
            mentee!.FullName,
            "mentee-to-mentor"
        );

        return Ok(new SuccessResponse { Message = "Feedback submitted successfully" });
    }

    [Authorize(Roles = "Mentor")]
    [HttpPost("mentor-to-mentee")]
    public async Task<IActionResult> CreateMentorToMenteeFeedback([FromBody] CreateMentorToMenteeFeedbackRequest request)
    {
        var userId = GetCurrentUserId();

        // Validate rating if provided
        if (request.Rating.HasValue && (request.Rating < 1 || request.Rating > 5))
        {
            return BadRequest(new ErrorResponse { Error = "Rating must be between 1 and 5" });
        }

        // Find booking
        var booking = await _context.Bookings
            .Include(b => b.Slot)
            .Include(b => b.Mentee)
            .FirstOrDefaultAsync(b => b.Id == request.BookingId);

        if (booking == null)
        {
            return NotFound(new ErrorResponse { Error = "Booking not found" });
        }

        // Verify booking belongs to current mentor
        if (booking.MentorId != userId)
        {
            return Forbid();
        }

        // Check if booking is completed or past
        if (booking.Status != BookingStatus.Completed && booking.Slot.EndTime >= DateTime.UtcNow)
        {
            return BadRequest(new ErrorResponse { Error = "Can only provide feedback for completed sessions" });
        }

        // Check if feedback already exists
        var existingFeedback = await _context.Feedbacks
            .FirstOrDefaultAsync(f => f.BookingId == request.BookingId && 
                                     f.FromUserId == userId &&
                                     f.RoleOfAuthor == FeedbackAuthorRole.Mentor);

        if (existingFeedback != null)
        {
            return BadRequest(new ErrorResponse { Error = "Feedback already submitted for this booking" });
        }

        // Create feedback
        var feedback = new Feedback
        {
            Id = Guid.NewGuid(),
            BookingId = request.BookingId,
            FromUserId = userId,
            ToUserId = booking.MenteeId,
            RoleOfAuthor = FeedbackAuthorRole.Mentor,
            Rating = request.Rating,
            Comment = request.Comment,
            CreatedAt = DateTime.UtcNow
        };

        _context.Feedbacks.Add(feedback);

        // Update booking status to completed if not already
        if (booking.Status != BookingStatus.Completed)
        {
            booking.Status = BookingStatus.Completed;
            booking.UpdatedAt = DateTime.UtcNow;
        }

        await _context.SaveChangesAsync();

        // Create notification for mentee
        var mentor = await _context.Users.FindAsync(userId);
        await _notificationService.CreateFeedbackNotificationAsync(
            booking.MenteeId,
            mentor!.FullName,
            "mentor-to-mentee"
        );

        return Ok(new SuccessResponse { Message = "Feedback submitted successfully" });
    }

    [HttpGet("mentor/{mentorId}")]
    public async Task<IActionResult> GetMentorFeedback(Guid mentorId)
    {
        var feedbacks = await _context.Feedbacks
            .Include(f => f.FromUser)
            .Include(f => f.ToUser)
            .Where(f => f.ToUserId == mentorId && f.RoleOfAuthor == FeedbackAuthorRole.Mentee)
            .OrderByDescending(f => f.CreatedAt)
            .ToListAsync();

        var feedbackDtos = feedbacks.Select(f => new FeedbackDto
        {
            Id = f.Id,
            BookingId = f.BookingId,
            FromUserId = f.FromUserId,
            FromUserName = f.FromUser.FullName,
            ToUserId = f.ToUserId,
            ToUserName = f.ToUser.FullName,
            RoleOfAuthor = f.RoleOfAuthor.ToString(),
            Rating = f.Rating,
            Comment = f.Comment,
            CreatedAt = f.CreatedAt
        }).ToList();

        return Ok(feedbackDtos);
    }

    [HttpGet("mentee/{menteeId}")]
    public async Task<IActionResult> GetMenteeFeedback(Guid menteeId)
    {
        var feedbacks = await _context.Feedbacks
            .Include(f => f.FromUser)
            .Include(f => f.ToUser)
            .Where(f => f.ToUserId == menteeId && f.RoleOfAuthor == FeedbackAuthorRole.Mentor)
            .OrderByDescending(f => f.CreatedAt)
            .ToListAsync();

        var feedbackDtos = feedbacks.Select(f => new FeedbackDto
        {
            Id = f.Id,
            BookingId = f.BookingId,
            FromUserId = f.FromUserId,
            FromUserName = f.FromUser.FullName,
            ToUserId = f.ToUserId,
            ToUserName = f.ToUser.FullName,
            RoleOfAuthor = f.RoleOfAuthor.ToString(),
            Rating = f.Rating,
            Comment = f.Comment,
            CreatedAt = f.CreatedAt
        }).ToList();

        return Ok(feedbackDtos);
    }
}