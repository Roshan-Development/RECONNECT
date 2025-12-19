// Controllers/AdminController.cs
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MentorConnect.Api.Data;
using MentorConnect.Api.DTOs;
using MentorConnect.Api.Models;
using MentorConnect.Api.Services;

namespace MentorConnect.Api.Controllers;

[Authorize(Roles = "Admin")]
[ApiController]
[Route("api/admin")]
public class AdminController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly NotificationService _notificationService;

    public AdminController(AppDbContext context, NotificationService notificationService)
    {
        _context = context;
        _notificationService = notificationService;
    }

    private Guid GetCurrentUserId()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        return Guid.Parse(userIdClaim!);
    }

    [HttpGet("mentors/pending")]
    public async Task<IActionResult> GetPendingMentors()
    {
        var pendingMentors = await _context.Users
            .Include(u => u.MentorProfile)
            .Where(u => u.Role == UserRole.Mentor && 
                       u.Status == UserStatus.Pending &&
                       u.MentorProfile != null)
            .OrderBy(u => u.CreatedAt)
            .ToListAsync();

        var mentorDtos = pendingMentors.Select(m => new PendingMentorDto
        {
            UserId = m.Id,
            FullName = m.FullName,
            Email = m.Email,
            Headline = m.MentorProfile!.Headline,
            Expertise = m.MentorProfile.ExpertiseCsv,
            Company = m.MentorProfile.Company,
            YearsExperience = m.MentorProfile.YearsExperience,
            PricePerSession = m.MentorProfile.PricePerSession,
            CreatedAt = m.CreatedAt
        }).ToList();

        return Ok(mentorDtos);
    }

    [HttpPost("mentors/{mentorId}/approve")]
    public async Task<IActionResult> ApproveMentor(Guid mentorId, [FromBody] ApproveMentorRequest? request)
    {
        var adminId = GetCurrentUserId();

        var mentor = await _context.Users
            .Include(u => u.MentorProfile)
            .FirstOrDefaultAsync(u => u.Id == mentorId && u.Role == UserRole.Mentor);

        if (mentor == null || mentor.MentorProfile == null)
        {
            return NotFound(new ErrorResponse { Error = "Mentor not found" });
        }

        if (mentor.Status == UserStatus.Active && mentor.MentorProfile.IsApproved)
        {
            return BadRequest(new ErrorResponse { Error = "Mentor is already approved" });
        }

        // Update mentor status
        mentor.Status = UserStatus.Active;
        mentor.MentorProfile.IsApproved = true;
        mentor.UpdatedAt = DateTime.UtcNow;
        mentor.MentorProfile.UpdatedAt = DateTime.UtcNow;

        // Create admin action record
        var adminAction = new AdminAction
        {
            Id = Guid.NewGuid(),
            AdminId = adminId,
            TargetUserId = mentorId,
            ActionType = AdminActionType.ApproveMentor,
            Reason = request?.Note,
            CreatedAt = DateTime.UtcNow
        };

        _context.AdminActions.Add(adminAction);
        await _context.SaveChangesAsync();

        // Create notification for mentor
        await _notificationService.CreateMentorApprovalNotificationsAsync(mentor, true);

        return Ok(new SuccessResponse { Message = "Mentor approved successfully" });
    }

    [HttpPost("mentors/{mentorId}/reject")]
    public async Task<IActionResult> RejectMentor(Guid mentorId, [FromBody] RejectMentorRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Reason))
        {
            return BadRequest(new ErrorResponse { Error = "Reason is required for rejection" });
        }

        var adminId = GetCurrentUserId();

        var mentor = await _context.Users
            .Include(u => u.MentorProfile)
            .FirstOrDefaultAsync(u => u.Id == mentorId && u.Role == UserRole.Mentor);

        if (mentor == null || mentor.MentorProfile == null)
        {
            return NotFound(new ErrorResponse { Error = "Mentor not found" });
        }

        // Update mentor status
        mentor.Status = UserStatus.Rejected;
        mentor.MentorProfile.IsApproved = false;
        mentor.UpdatedAt = DateTime.UtcNow;
        mentor.MentorProfile.UpdatedAt = DateTime.UtcNow;

        // Create admin action record
        var adminAction = new AdminAction
        {
            Id = Guid.NewGuid(),
            AdminId = adminId,
            TargetUserId = mentorId,
            ActionType = AdminActionType.RejectMentor,
            Reason = request.Reason,
            CreatedAt = DateTime.UtcNow
        };

        _context.AdminActions.Add(adminAction);
        await _context.SaveChangesAsync();

        // Create notification for mentor
        await _notificationService.CreateMentorApprovalNotificationsAsync(mentor, false, request.Reason);

        return Ok(new SuccessResponse { Message = "Mentor rejected successfully" });
    }

    [HttpGet("bookings")]
    public async Task<IActionResult> GetAllBookings([FromQuery] string? status)
    {
        var query = _context.Bookings
            .Include(b => b.Mentor)
            .Include(b => b.Mentee)
            .Include(b => b.Slot)
            .AsQueryable();

        // Filter by status if provided
        if (!string.IsNullOrWhiteSpace(status))
        {
            if (Enum.TryParse<BookingStatus>(status, true, out var bookingStatus))
            {
                query = query.Where(b => b.Status == bookingStatus);
            }
        }

        var bookings = await query
            .OrderByDescending(b => b.CreatedAt)
            .ToListAsync();

        var bookingDtos = bookings.Select(b => new BookingDto
        {
            Id = b.Id,
            MentorId = b.MentorId,
            MentorName = b.Mentor.FullName,
            MenteeId = b.MenteeId,
            MenteeName = b.Mentee.FullName,
            SlotId = b.SlotId,
            StartTime = b.Slot.StartTime,
            EndTime = b.Slot.EndTime,
            Status = b.Status.ToString(),
            MeetingLink = b.MeetingLink,
            CreatedAt = b.CreatedAt
        }).ToList();

        return Ok(bookingDtos);
    }

    [HttpGet("feedback")]
    public async Task<IActionResult> GetAllFeedback()
    {
        var feedbacks = await _context.Feedbacks
            .Include(f => f.FromUser)
            .Include(f => f.ToUser)
            .Include(f => f.Booking)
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

    [HttpGet("users")]
    public async Task<IActionResult> GetUserStats()
    {
        var totalMentees = await _context.Users.CountAsync(u => u.Role == UserRole.Mentee);
        var totalMentors = await _context.Users.CountAsync(u => u.Role == UserRole.Mentor);
        var activeMentors = await _context.Users.CountAsync(u => u.Role == UserRole.Mentor && u.Status == UserStatus.Active);
        var pendingMentors = await _context.Users.CountAsync(u => u.Role == UserRole.Mentor && u.Status == UserStatus.Pending);
        var rejectedMentors = await _context.Users.CountAsync(u => u.Role == UserRole.Mentor && u.Status == UserStatus.Rejected);
        var totalBookings = await _context.Bookings.CountAsync();
        var completedBookings = await _context.Bookings.CountAsync(b => b.Status == BookingStatus.Completed);

        // Calculate User Growth (Last 6 months)
        var userGrowth = new List<UserGrowthDataPoint>();
        var bookingTrends = new List<BookingTrendDataPoint>();
        var today = DateTime.UtcNow;

        for (int i = 5; i >= 0; i--)
        {
            var monthDate = today.AddMonths(-i);
            var monthStart = DateTime.SpecifyKind(new DateTime(monthDate.Year, monthDate.Month, 1), DateTimeKind.Utc);
            var monthEnd = monthStart.AddMonths(1).AddTicks(-1);

            // User Growth
            var newMentees = await _context.Users
                .CountAsync(u => u.Role == UserRole.Mentee && u.CreatedAt >= monthStart && u.CreatedAt <= monthEnd);
            
            var newMentors = await _context.Users
                .CountAsync(u => u.Role == UserRole.Mentor && u.CreatedAt >= monthStart && u.CreatedAt <= monthEnd);

            userGrowth.Add(new UserGrowthDataPoint
            {
                Month = monthDate.ToString("MMM"),
                Mentees = newMentees,
                Mentors = newMentors
            });

            // Booking Trends
            var completed = await _context.Bookings
                .CountAsync(b => b.Status == BookingStatus.Completed && b.Slot.StartTime >= monthStart && b.Slot.StartTime <= monthEnd);
            
            var cancelled = await _context.Bookings
                .CountAsync(b => b.Status == BookingStatus.Cancelled && b.Slot.StartTime >= monthStart && b.Slot.StartTime <= monthEnd);

            bookingTrends.Add(new BookingTrendDataPoint
            {
                Month = monthDate.ToString("MMM"),
                Completed = completed,
                Cancelled = cancelled
            });
        }

        var stats = new UserStatsDto
        {
            TotalMentees = totalMentees,
            TotalMentors = totalMentors,
            ActiveMentors = activeMentors,
            PendingMentors = pendingMentors,
            RejectedMentors = rejectedMentors,
            TotalBookings = totalBookings,
            CompletedBookings = completedBookings,
            UserGrowth = userGrowth,
            BookingTrends = bookingTrends
        };

        return Ok(stats);
    }

    [HttpGet("users/all")]
    public async Task<IActionResult> GetAllUsers()
    {
        var users = await _context.Users
            .OrderByDescending(u => u.CreatedAt)
            .ToListAsync();

        var userDtos = users.Select(u => new
        {
            UserId = u.Id,
            FullName = u.FullName,
            Email = u.Email,
            Role = u.Role.ToString(),
            Status = u.Status.ToString(),
            ProfileImageUrl = u.ProfileImageUrl,
            CreatedAt = u.CreatedAt
        }).ToList();

        return Ok(userDtos);
    }

    [HttpDelete("users/{userId}")]
    public async Task<IActionResult> DeleteUser(Guid userId)
    {
        var adminId = GetCurrentUserId();

        // Prevent admin from deleting themselves
        if (userId == adminId)
        {
            return BadRequest(new ErrorResponse { Error = "Cannot delete your own account" });
        }

        var user = await _context.Users
            .Include(u => u.MenteeProfile)
            .Include(u => u.MentorProfile)
            .FirstOrDefaultAsync(u => u.Id == userId);

        if (user == null)
        {
            return NotFound(new ErrorResponse { Error = "User not found" });
        }

        // Prevent deleting other admins
        if (user.Role == UserRole.Admin)
        {
            return BadRequest(new ErrorResponse { Error = "Cannot delete admin accounts" });
        }

        try
        {
            // Delete related data in order (cascade delete)
            
            // 1. Delete notifications
            var notifications = await _context.Notifications
                .Where(n => n.UserId == userId)
                .ToListAsync();
            _context.Notifications.RemoveRange(notifications);

            // 2. Delete feedback (both from and to this user)
            var feedbacks = await _context.Feedbacks
                .Where(f => f.FromUserId == userId || f.ToUserId == userId)
                .ToListAsync();
            _context.Feedbacks.RemoveRange(feedbacks);

            // 3. Delete availability slots if mentor
            if (user.Role == UserRole.Mentor)
            {
                var slots = await _context.AvailabilitySlots
                    .Where(s => s.MentorId == userId)
                    .ToListAsync();
                _context.AvailabilitySlots.RemoveRange(slots);
            }

            // 4. Delete bookings (as mentor or mentee)
            var bookings = await _context.Bookings
                .Where(b => b.MentorId == userId || b.MenteeId == userId)
                .ToListAsync();
            _context.Bookings.RemoveRange(bookings);

            // 5. Delete admin actions
            var adminActions = await _context.AdminActions
                .Where(a => a.AdminId == userId || a.TargetUserId == userId)
                .ToListAsync();
            _context.AdminActions.RemoveRange(adminActions);

            // 6. Delete profile
            if (user.MenteeProfile != null)
            {
                _context.MenteeProfiles.Remove(user.MenteeProfile);
            }
            if (user.MentorProfile != null)
            {
                _context.MentorProfiles.Remove(user.MentorProfile);
            }

            // 7. Finally, delete the user
            _context.Users.Remove(user);

            await _context.SaveChangesAsync();

            return Ok(new SuccessResponse { Message = $"User {user.FullName} deleted successfully" });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new ErrorResponse 
            { 
                Error = "Failed to delete user", 
                Details = ex.Message 
            });
        }
    }
}