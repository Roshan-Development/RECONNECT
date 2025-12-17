// Controllers/MentorController.cs
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MentorConnect.Api.Data;
using MentorConnect.Api.DTOs;
using MentorConnect.Api.Models;

namespace MentorConnect.Api.Controllers;

[Authorize(Roles = "Mentor")]
[ApiController]
[Route("api/mentors")]
public class MentorController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly ILogger<MentorController> _logger;

    public MentorController(AppDbContext context, ILogger<MentorController> logger)
    {
        _context = context;
        _logger = logger;
    }

    private Guid GetCurrentUserId()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userIdClaim) || !Guid.TryParse(userIdClaim, out var userId))
        {
            throw new UnauthorizedAccessException("Invalid user ID in token");
        }
        return userId;
    }

    [HttpGet("me/profile")]
    public async Task<IActionResult> GetMyProfile()
    {
        try
        {
            var userId = GetCurrentUserId();

            var profile = await _context.MentorProfiles
                .FirstOrDefaultAsync(p => p.UserId == userId);

            if (profile == null)
            {
                return NotFound(new ErrorResponse { Error = "Profile not found" });
            }

            return Ok(new MentorProfileDto
            {
                Id = profile.Id,
                UserId = profile.UserId,
                Headline = profile.Headline,
                ExpertiseCsv = profile.ExpertiseCsv,
                Company = profile.Company,
                YearsExperience = profile.YearsExperience,
                Age = profile.Age,
                PricePerSession = profile.PricePerSession,
                MinSalary = profile.MinSalary,
                MaxSalary = profile.MaxSalary,
                Bio = profile.Bio,
                LinkedInUrl = profile.LinkedInUrl,
                GitHubUrl = profile.GitHubUrl,
                IsApproved = profile.IsApproved
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting mentor profile");
            return StatusCode(500, new ErrorResponse { Error = "Failed to get profile", Details = ex.Message });
        }
    }

    [HttpPut("me/profile")]
    public async Task<IActionResult> UpdateMyProfile([FromBody] UpdateMentorProfileRequest request)
    {
        try
        {
            var userId = GetCurrentUserId();

            var profile = await _context.MentorProfiles
                .FirstOrDefaultAsync(p => p.UserId == userId);

            if (profile == null)
            {
                return NotFound(new ErrorResponse { Error = "Profile not found" });
            }

            // Update fields
            if (!string.IsNullOrWhiteSpace(request.Headline))
                profile.Headline = request.Headline;
            
            if (!string.IsNullOrWhiteSpace(request.Expertise))
                profile.ExpertiseCsv = request.Expertise;
            
            if (!string.IsNullOrWhiteSpace(request.Company))
                profile.Company = request.Company;
            
            if (request.YearsExperience > 0)
                profile.YearsExperience = request.YearsExperience;
            
            if (request.Age > 0)
                profile.Age = request.Age;
            
            if (request.PricePerSession > 0)
                profile.PricePerSession = request.PricePerSession;
            
            if (request.MinSalary > 0)
                profile.MinSalary = request.MinSalary;
            
            if (request.MaxSalary > 0)
                profile.MaxSalary = request.MaxSalary;
            
            if (!string.IsNullOrWhiteSpace(request.Bio))
                profile.Bio = request.Bio;
            
            if (!string.IsNullOrWhiteSpace(request.LinkedInUrl))
                profile.LinkedInUrl = request.LinkedInUrl;
            
            if (!string.IsNullOrWhiteSpace(request.GitHubUrl))
                profile.GitHubUrl = request.GitHubUrl;

            profile.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return Ok(new MentorProfileDto
            {
                Id = profile.Id,
                UserId = profile.UserId,
                Headline = profile.Headline,
                ExpertiseCsv = profile.ExpertiseCsv,
                Company = profile.Company,
                YearsExperience = profile.YearsExperience,
                Age = profile.Age,
                PricePerSession = profile.PricePerSession,
                MinSalary = profile.MinSalary,
                MaxSalary = profile.MaxSalary,
                Bio = profile.Bio,
                LinkedInUrl = profile.LinkedInUrl,
                GitHubUrl = profile.GitHubUrl,
                IsApproved = profile.IsApproved
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating mentor profile");
            return StatusCode(500, new ErrorResponse { Error = "Failed to update profile", Details = ex.Message });
        }
    }

    [HttpGet("me/slots")]
    public async Task<IActionResult> GetMySlots()
    {
        try
        {
            var userId = GetCurrentUserId();

            var slots = await _context.AvailabilitySlots
                .Where(s => s.MentorId == userId)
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
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting slots");
            return StatusCode(500, new ErrorResponse { Error = "Failed to get slots", Details = ex.Message });
        }
    }

    [HttpPost("me/slots")]
    public async Task<IActionResult> CreateSlots([FromBody] List<CreateSlotRequest> requests)
    {
        try
        {
            if (requests == null || !requests.Any())
            {
                return BadRequest(new ErrorResponse { Error = "At least one slot is required" });
            }

            var userId = GetCurrentUserId();
            
            // Verify user is a mentor and is approved
            var user = await _context.Users
                .Include(u => u.MentorProfile)
                .FirstOrDefaultAsync(u => u.Id == userId);

            if (user == null || user.Role != UserRole.Mentor)
            {
                return Forbid();
            }

            if (user.MentorProfile == null || !user.MentorProfile.IsApproved)
            {
                return BadRequest(new ErrorResponse 
                { 
                    Error = "Your mentor profile must be approved before creating availability slots" 
                });
            }

            var createdSlots = new List<AvailabilitySlot>();
            var errors = new List<string>();

            foreach (var request in requests)
            {
                // Validate times
                if (request.StartTime >= request.EndTime)
                {
                    errors.Add($"Start time {request.StartTime} must be before end time {request.EndTime}");
                    continue;
                }

                if (request.StartTime <= DateTime.UtcNow)
                {
                    errors.Add($"Cannot create slots in the past: {request.StartTime}");
                    continue;
                }

                // Check for overlapping slots
                var overlapping = await _context.AvailabilitySlots
                    .Where(s => s.MentorId == userId &&
                               s.Status != SlotStatus.Cancelled &&
                               ((s.StartTime < request.EndTime && s.EndTime > request.StartTime)))
                    .AnyAsync();

                if (overlapping)
                {
                    errors.Add($"Slot {request.StartTime} to {request.EndTime} overlaps with existing slot");
                    continue;
                }

                var slot = new AvailabilitySlot
                {
                    Id = Guid.NewGuid(),
                    MentorId = userId,
                    StartTime = request.StartTime,
                    EndTime = request.EndTime,
                    Status = SlotStatus.Available,
                    CreatedAt = DateTime.UtcNow
                };

                _context.AvailabilitySlots.Add(slot);
                createdSlots.Add(slot);
            }

            if (!createdSlots.Any())
            {
                return BadRequest(new ErrorResponse 
                { 
                    Error = "No valid slots to create", 
                    Details = string.Join("; ", errors) 
                });
            }

            await _context.SaveChangesAsync();

            _logger.LogInformation($"Created {createdSlots.Count} slots for mentor {userId}");

            var slotDtos = createdSlots.Select(s => new AvailabilitySlotDto
            {
                Id = s.Id,
                MentorId = s.MentorId,
                StartTime = s.StartTime,
                EndTime = s.EndTime,
                Status = s.Status.ToString()
            }).ToList();

            var response = new
            {
                message = $"Successfully created {createdSlots.Count} slot(s)",
                slots = slotDtos,
                errors = errors.Any() ? errors : null
            };

            return Ok(response);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating slots");
            return StatusCode(500, new ErrorResponse { Error = "Failed to create slots", Details = ex.Message });
        }
    }

    [HttpDelete("me/slots/{slotId}")]
    public async Task<IActionResult> DeleteSlot(Guid slotId)
    {
        try
        {
            var userId = GetCurrentUserId();

            var slot = await _context.AvailabilitySlots
                .FirstOrDefaultAsync(s => s.Id == slotId && s.MentorId == userId);

            if (slot == null)
            {
                return NotFound(new ErrorResponse { Error = "Slot not found" });
            }

            if (slot.Status == SlotStatus.Booked)
            {
                return BadRequest(new ErrorResponse { Error = "Cannot delete a booked slot" });
            }

            _context.AvailabilitySlots.Remove(slot);
            await _context.SaveChangesAsync();

            _logger.LogInformation($"Deleted slot {slotId} for mentor {userId}");

            return Ok(new SuccessResponse { Message = "Slot deleted successfully" });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting slot");
            return StatusCode(500, new ErrorResponse { Error = "Failed to delete slot", Details = ex.Message });
        }
    }

    [HttpGet("me/bookings/upcoming")]
    public async Task<IActionResult> GetUpcomingBookings()
    {
        try
        {
            var userId = GetCurrentUserId();

            var bookings = await _context.Bookings
                .Include(b => b.Mentor)
                .Include(b => b.Mentee)
                .Include(b => b.Slot)
                .Where(b => b.MentorId == userId && 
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
                CreditsAwarded = b.CreditsAwarded,
                CreatedAt = b.CreatedAt
            }).ToList();

            return Ok(bookingDtos);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting upcoming bookings");
            return StatusCode(500, new ErrorResponse { Error = "Failed to get bookings", Details = ex.Message });
        }
    }

    [HttpGet("me/bookings/past")]
    public async Task<IActionResult> GetPastBookings()
    {
        try
        {
            var userId = GetCurrentUserId();

            var bookings = await _context.Bookings
                .Include(b => b.Mentor)
                .Include(b => b.Mentee)
                .Include(b => b.Slot)
                .Where(b => b.MentorId == userId && 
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
                CreditsAwarded = b.CreditsAwarded,
                CreatedAt = b.CreatedAt
            }).ToList();

            return Ok(bookingDtos);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting past bookings");
            return StatusCode(500, new ErrorResponse { Error = "Failed to get bookings", Details = ex.Message });
        }
    }
    [HttpGet("dashboard/stats")]
    public async Task<IActionResult> GetDashboardStats()
    {
        try
        {
            var userId = GetCurrentUserId();

            // Get mentor profile for pricing
            var profile = await _context.MentorProfiles
                .FirstOrDefaultAsync(p => p.UserId == userId);

            if (profile == null)
            {
                return NotFound(new ErrorResponse { Error = "Profile not found" });
            }

            // Get all bookings
            var bookings = await _context.Bookings
                .Include(b => b.Slot)
                .Where(b => b.MentorId == userId)
                .ToListAsync();

            var completedBookings = bookings.Where(b => b.Status == BookingStatus.Completed).ToList();
            var upcomingBookings = bookings.Where(b => b.Status == BookingStatus.Upcoming && b.Slot.StartTime > DateTime.UtcNow).ToList();

            // Calculate stats
            var totalEarnings = completedBookings.Count * profile.PricePerSession;
            var activeMentees = bookings.Select(b => b.MenteeId).Distinct().Count();
            var upcomingSessionsCount = upcomingBookings.Count;
            
            var hoursMentored = completedBookings.Sum(b => (b.Slot.EndTime - b.Slot.StartTime).TotalHours);

            // Gamification Logic (Simple calculation)
            // Level = 1 + (Hours / 10)
            var level = 1 + (int)(hoursMentored / 10);
            
            // XP = (Hours * 100) + (Earnings / 10)
            var xp = (int)(hoursMentored * 100 + (double)totalEarnings / 10);

            var nextMilestone = $"Reach {(level + 1) * 10} hours to level up!";

            // Calculate Earnings History (Last 6 months)
            var earningsHistory = new List<EarningsDataPoint>();
            var today = DateTime.UtcNow;
            for (int i = 5; i >= 0; i--)
            {
                var monthDate = today.AddMonths(-i);
                var monthStart = new DateTime(monthDate.Year, monthDate.Month, 1);
                var monthEnd = monthStart.AddMonths(1).AddTicks(-1);

                var earningsInMonth = completedBookings
                    .Where(b => b.Slot.StartTime >= monthStart && b.Slot.StartTime <= monthEnd)
                    .Count() * profile.PricePerSession;

                earningsHistory.Add(new EarningsDataPoint
                {
                    Month = monthDate.ToString("MMM"),
                    Amount = earningsInMonth
                });
            }

            // Calculate Satisfaction Distribution
            var feedbacks = await _context.Feedbacks
                .Where(f => f.ToUserId == userId && f.RoleOfAuthor == FeedbackAuthorRole.Mentee && f.Rating.HasValue)
                .ToListAsync();

            var satisfactionDistribution = new List<SatisfactionDataPoint>();
            var ratings = feedbacks.GroupBy(f => f.Rating!.Value).ToDictionary(g => g.Key, g => g.Count());
            
            // Helper to get color
            string GetRatingColor(int rating) => rating switch
            {
                5 => "#10b981", // Emerald
                4 => "#3b82f6", // Blue
                3 => "#f59e0b", // Amber
                2 => "#f97316", // Orange
                1 => "#ef4444", // Red
                _ => "#94a3b8"  // Slate
            };

            for (int i = 5; i >= 1; i--)
            {
                if (ratings.ContainsKey(i))
                {
                    satisfactionDistribution.Add(new SatisfactionDataPoint
                    {
                        Rating = $"{i} Stars",
                        Count = ratings[i],
                        Fill = GetRatingColor(i)
                    });
                }
            }

            return Ok(new MentorDashboardStatsDto
            {
                TotalEarnings = totalEarnings,
                ActiveMentees = activeMentees,
                UpcomingSessionsCount = upcomingSessionsCount,
                HoursMentored = Math.Round(hoursMentored, 1),
                Level = level,
                XP = xp,
                NextMilestone = nextMilestone,
                EarningsHistory = earningsHistory,
                SatisfactionDistribution = satisfactionDistribution
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting dashboard stats");
            return StatusCode(500, new ErrorResponse { Error = "Failed to get dashboard stats", Details = ex.Message });
        }
    }
}