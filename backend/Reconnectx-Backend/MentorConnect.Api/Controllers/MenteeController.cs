// Controllers/MenteeController.cs
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MentorConnect.Api.Data;
using MentorConnect.Api.DTOs;
using MentorConnect.Api.Models;
using MentorConnect.Api.Services;

namespace MentorConnect.Api.Controllers;

[Authorize(Roles = "Mentee")]
[ApiController]
[Route("api/mentees")]
public class MenteeController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly BookingService _bookingService;
    private readonly ILogger<MenteeController> _logger;

    public MenteeController(AppDbContext context, BookingService bookingService, ILogger<MenteeController> logger)
    {
        _context = context;
        _bookingService = bookingService;
        _logger = logger;
    }

    private Guid GetCurrentUserId()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        return Guid.Parse(userIdClaim!);
    }

    [HttpGet("me/profile")]
    public async Task<IActionResult> GetMyProfile()
    {
        var userId = GetCurrentUserId();

        var profile = await _context.MenteeProfiles
            .FirstOrDefaultAsync(p => p.UserId == userId);

        if (profile == null)
        {
            return NotFound(new ErrorResponse { Error = "Profile not found" });
        }

        return Ok(new MenteeProfileDto
        {
            Id = profile.Id,
            UserId = profile.UserId,
            CurrentRole = profile.CurrentRole,
            TargetRole = profile.TargetRole,
            TargetCompany = profile.TargetCompany,
            Goals = profile.Goals,
            Credits = profile.Credits
        });
    }

    [HttpPut("me/profile")]
    public async Task<IActionResult> UpdateMyProfile([FromBody] UpdateMenteeProfileRequest request)
    {
        var userId = GetCurrentUserId();

        var profile = await _context.MenteeProfiles
            .FirstOrDefaultAsync(p => p.UserId == userId);

        if (profile == null)
        {
            return NotFound(new ErrorResponse { Error = "Profile not found" });
        }

        profile.CurrentRole = request.CurrentRole ?? profile.CurrentRole;
        profile.TargetRole = request.TargetRole ?? profile.TargetRole;
        profile.TargetCompany = request.TargetCompany ?? profile.TargetCompany;
        profile.Goals = request.Goals ?? profile.Goals;
        profile.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return Ok(new MenteeProfileDto
        {
            Id = profile.Id,
            UserId = profile.UserId,
            CurrentRole = profile.CurrentRole,
            TargetRole = profile.TargetRole,
            TargetCompany = profile.TargetCompany,
            Goals = profile.Goals
        });
    }

    [HttpGet("mentors")]
    public async Task<IActionResult> GetMentors([FromQuery] string? skill)
    {
        var query = _context.Users
            .Include(u => u.MentorProfile)
            .Where(u => u.Role == UserRole.Mentor && 
                        u.Status == UserStatus.Active &&
                        u.MentorProfile != null &&
                        u.MentorProfile.IsApproved);

        // Filter by skill if provided
        if (!string.IsNullOrWhiteSpace(skill))
        {
            var searchTerm = skill.Trim();
            query = query.Where(u => u.MentorProfile!.ExpertiseCsv.ToLower().Contains(searchTerm.ToLower()));

            // Save search history
            try 
            {
                var userId = GetCurrentUserId();
                var searchHistory = new SearchHistory
                {
                    Id = Guid.NewGuid(),
                    UserId = userId,
                    SearchQuery = searchTerm,
                    CreatedAt = DateTime.UtcNow
                };
                _context.SearchHistories.Add(searchHistory);
                // We don't await SaveChanges here to avoid blocking the response significantly, 
                // or we can await it. Awaiting is safer for consistency.
                await _context.SaveChangesAsync();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error saving search history in GetMentors");
            }
        }

        var mentors = await query.ToListAsync();

        var mentorDtos = new List<MentorListDto>();

        foreach (var mentor in mentors)
        {
            // Calculate average rating
            var feedbacks = await _context.Feedbacks
                .Where(f => f.ToUserId == mentor.Id && 
                           f.RoleOfAuthor == FeedbackAuthorRole.Mentee &&
                           f.Rating.HasValue)
                .ToListAsync();

            var avgRating = feedbacks.Any() ? feedbacks.Average(f => f.Rating!.Value) : 0;
            var totalRatings = feedbacks.Count;

            mentorDtos.Add(new MentorListDto
            {
                MentorId = mentor.Id,
                Name = mentor.FullName,
                ProfileImageUrl = mentor.ProfileImageUrl,
                Headline = mentor.MentorProfile!.Headline,
                Skills = mentor.MentorProfile.ExpertiseCsv
                    .Split(',', StringSplitOptions.RemoveEmptyEntries)
                    .Select(s => s.Trim())
                    .ToList(),
                Company = mentor.MentorProfile.Company,
                YearsExperience = mentor.MentorProfile.YearsExperience,
                PricePerSession = mentor.MentorProfile.PricePerSession,
                AverageRating = Math.Round(avgRating, 2),
                TotalRatings = totalRatings
            });
        }

        return Ok(mentorDtos);
    }

    [HttpGet("mentors/{mentorId}/slots")]
    public async Task<IActionResult> GetMentorSlots(Guid mentorId)
    {
        var mentor = await _context.Users
            .Include(u => u.MentorProfile)
            .FirstOrDefaultAsync(u => u.Id == mentorId && u.Role == UserRole.Mentor);

        if (mentor == null || mentor.MentorProfile == null)
        {
            return NotFound(new ErrorResponse { Error = "Mentor not found" });
        }

        if (!mentor.MentorProfile.IsApproved || mentor.Status != UserStatus.Active)
        {
            return BadRequest(new ErrorResponse { Error = "Mentor is not available for booking" });
        }

        var slots = await _context.AvailabilitySlots
            .Where(s => s.MentorId == mentorId && 
                       s.Status == SlotStatus.Available &&
                       s.StartTime > DateTime.UtcNow)
            .OrderBy(s => s.StartTime)
            .ToListAsync();

        var slotDtos = slots.Select(s => new AvailabilitySlotDto
        {
            Id = s.Id,
            MentorId = s.MentorId,
            StartTime = s.StartTime,
            EndTime = s.EndTime,
            Status = s.Status.ToString()
        }).ToList();

        return Ok(slotDtos);
    }

    [HttpPost("bookings")]
    public async Task<IActionResult> CreateBooking([FromBody] CreateBookingRequest request)
    {
        try
        {
            var menteeId = GetCurrentUserId();
            var booking = await _bookingService.CreateBookingAsync(menteeId, request.MentorId, request.SlotId);

            // Load related entities for response
            await _context.Entry(booking)
                .Reference(b => b.Mentor)
                .LoadAsync();
            await _context.Entry(booking)
                .Reference(b => b.Mentee)
                .LoadAsync();
            await _context.Entry(booking)
                .Reference(b => b.Slot)
                .LoadAsync();

            var bookingDto = new BookingDto
            {
                Id = booking.Id,
                MentorId = booking.MentorId,
                MentorName = booking.Mentor.FullName,
                MentorProfileImage = booking.Mentor.ProfileImageUrl,
                MenteeId = booking.MenteeId,
                MenteeName = booking.Mentee.FullName,
                MenteeProfileImage = booking.Mentee.ProfileImageUrl,
                SlotId = booking.SlotId,
                StartTime = booking.Slot.StartTime,
                EndTime = booking.Slot.EndTime,
                Status = booking.Status.ToString(),
                MeetingLink = booking.MeetingLink,
                CreatedAt = booking.CreatedAt
            };

            return Ok(bookingDto);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new ErrorResponse { Error = ex.Message });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new ErrorResponse { Error = "Booking failed", Details = ex.Message });
        }
    }

    [HttpGet("bookings/upcoming")]
    public async Task<IActionResult> GetUpcomingBookings()
    {
        var userId = GetCurrentUserId();

        var bookings = await _context.Bookings
            .Include(b => b.Mentor)
            .Include(b => b.Mentee)
            .Include(b => b.Slot)
            .Where(b => b.MenteeId == userId && 
                       b.Status == BookingStatus.Upcoming &&
                       b.Slot.StartTime > DateTime.UtcNow)
            .OrderBy(b => b.Slot.StartTime)
            .ToListAsync();

        var bookingDtos = bookings.Select(b => new BookingDto
        {
            Id = b.Id,
            MentorId = b.MentorId,
            MentorName = b.Mentor.FullName,
            MentorProfileImage = b.Mentor.ProfileImageUrl,
            MenteeId = b.MenteeId,
            MenteeName = b.Mentee.FullName,
            MenteeProfileImage = b.Mentee.ProfileImageUrl,
            SlotId = b.SlotId,
            StartTime = b.Slot.StartTime,
            EndTime = b.Slot.EndTime,
            Status = b.Status.ToString(),
            MeetingLink = b.MeetingLink,
            CreatedAt = b.CreatedAt
        }).ToList();

        return Ok(bookingDtos);
    }

    [HttpGet("bookings/past")]
    public async Task<IActionResult> GetPastBookings()
    {
        var userId = GetCurrentUserId();

        var bookings = await _context.Bookings
            .Include(b => b.Mentor)
            .Include(b => b.Mentee)
            .Include(b => b.Slot)
            .Where(b => b.MenteeId == userId && 
                       (b.Status == BookingStatus.Completed ||
                        (b.Status == BookingStatus.Upcoming && b.Slot.EndTime < DateTime.UtcNow)))
            .OrderByDescending(b => b.Slot.StartTime)
            .ToListAsync();

        var bookingDtos = bookings.Select(b => new BookingDto
        {
            Id = b.Id,
            MentorId = b.MentorId,
            MentorName = b.Mentor.FullName,
            MentorProfileImage = b.Mentor.ProfileImageUrl,
            MenteeId = b.MenteeId,
            MenteeName = b.Mentee.FullName,
            MenteeProfileImage = b.Mentee.ProfileImageUrl,
            SlotId = b.SlotId,
            StartTime = b.Slot.StartTime,
            EndTime = b.Slot.EndTime,
            Status = b.Status.ToString(),
            MeetingLink = b.MeetingLink,
            CreatedAt = b.CreatedAt
        }).ToList();

        return Ok(bookingDtos);
    }
    [HttpGet("dashboard/stats")]
    public async Task<IActionResult> GetDashboardStats()
    {
        try
        {
            var userId = GetCurrentUserId();

            // Get all bookings
            var bookings = await _context.Bookings
                .Include(b => b.Slot)
                .Where(b => b.MenteeId == userId)
                .ToListAsync();

            var completedBookings = bookings.Where(b => b.Status == BookingStatus.Completed).ToList();
            var upcomingBookings = bookings.Where(b => b.Status == BookingStatus.Upcoming && b.Slot.StartTime > DateTime.UtcNow).ToList();

            // Calculate stats
            var totalSessions = completedBookings.Count;
            var activeMentors = bookings.Select(b => b.MentorId).Distinct().Count();
            var upcomingSessionsCount = upcomingBookings.Count;
            
            var hoursLearned = completedBookings.Sum(b => (b.Slot.EndTime - b.Slot.StartTime).TotalHours);

            // Gamification Logic
            // Level = 1 + (Hours / 5) (Easier to level up as mentee)
            var level = 1 + (int)(hoursLearned / 5);
            
            // XP = (Hours * 50) + (Sessions * 20)
            var xp = (int)(hoursLearned * 50 + totalSessions * 20);

            var nextMilestone = $"Reach {(level + 1) * 5} hours to level up!";

            // Calculate Learning Activity (Last 6 months)
            var learningActivity = new List<ActivityDataPoint>();
            var today = DateTime.UtcNow;
            for (int i = 5; i >= 0; i--)
            {
                var monthDate = today.AddMonths(-i);
                var monthStart = new DateTime(monthDate.Year, monthDate.Month, 1);
                var monthEnd = monthStart.AddMonths(1).AddTicks(-1);

                var hoursInMonth = completedBookings
                    .Where(b => b.Slot.StartTime >= monthStart && b.Slot.StartTime <= monthEnd)
                    .Sum(b => (b.Slot.EndTime - b.Slot.StartTime).TotalHours);

                learningActivity.Add(new ActivityDataPoint
                {
                    Month = monthDate.ToString("MMM"),
                    Hours = Math.Round(hoursInMonth, 1)
                });
            }

            return Ok(new MenteeDashboardStatsDto
            {
                TotalSessions = totalSessions,
                UpcomingSessionsCount = upcomingSessionsCount,
                ActiveMentors = activeMentors,
                HoursLearned = Math.Round(hoursLearned, 1),
                Level = level,
                XP = xp,
                NextMilestone = nextMilestone,
                LearningActivity = learningActivity
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new ErrorResponse { Error = "Failed to get dashboard stats", Details = ex.Message });
        }
    }
}