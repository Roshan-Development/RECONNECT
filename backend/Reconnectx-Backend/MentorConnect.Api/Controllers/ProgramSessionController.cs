using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MentorConnect.Api.Data;
using MentorConnect.Api.Models;
using MentorConnect.Api.Services;

namespace MentorConnect.Api.Controllers;

[Authorize]
[ApiController]
[Route("api")]
public class ProgramSessionController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly ILogger<ProgramSessionController> _logger;
    private readonly NotificationService _notificationService;

    public ProgramSessionController(AppDbContext context, ILogger<ProgramSessionController> logger, NotificationService notificationService)
    {
        _context = context;
        _logger = logger;
        _notificationService = notificationService;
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

    [HttpGet("enrollments/{enrollmentId}/sessions")]
    public async Task<IActionResult> GetSessions(Guid enrollmentId)
    {
        try
        {
            var userId = GetCurrentUserId();

            var enrollment = await _context.ProgramEnrollments
                .Include(e => e.Program)
                .FirstOrDefaultAsync(e => e.Id == enrollmentId);

            if (enrollment == null)
            {
                return NotFound(new { error = "Enrollment not found" });
            }

            // Allow access if user is the mentee or the mentor of the program
            if (enrollment.MenteeId != userId && enrollment.Program.MentorId != userId)
            {
                return Forbid();
            }

            var sessions = await _context.ProgramSessions
                .Where(s => s.EnrollmentId == enrollmentId)
                .OrderBy(s => s.ScheduledTime)
                .ToListAsync();

            return Ok(sessions);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting sessions");
            return StatusCode(500, new { error = "Failed to get sessions" });
        }
    }

    [Authorize(Roles = "Mentor")]
    [HttpPost("enrollments/{enrollmentId}/sessions")]
    public async Task<IActionResult> CreateSession(Guid enrollmentId, [FromBody] CreateSessionRequest request)
    {
        try
        {
            var userId = GetCurrentUserId();

            var enrollment = await _context.ProgramEnrollments
                .Include(e => e.Program)
                .FirstOrDefaultAsync(e => e.Id == enrollmentId);

            if (enrollment == null)
            {
                return NotFound(new { error = "Enrollment not found" });
            }

            if (enrollment.Program.MentorId != userId)
            {
                return Forbid();
            }

            if (request.ScheduledTime <= DateTime.UtcNow)
            {
                return BadRequest(new { error = "Cannot schedule sessions in the past" });
            }

            var session = new ProgramSession
            {
                Id = Guid.NewGuid(),
                EnrollmentId = enrollmentId,
                ScheduledTime = request.ScheduledTime,
                DurationMinutes = request.DurationMinutes > 0 ? request.DurationMinutes : 60,
                MeetingLink = request.MeetingLink,
                Notes = request.Notes,
                Status = SessionStatus.Scheduled,
                CreatedAt = DateTime.UtcNow
            };

            _context.ProgramSessions.Add(session);
            await _context.SaveChangesAsync();

            await _notificationService.CreateSessionNotificationAsync(
                enrollment.MenteeId,
                enrollment.Program.Title,
                session.ScheduledTime,
                "Scheduled"
            );

            return Ok(session);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating session");
            return StatusCode(500, new { error = "Failed to create session" });
        }
    }

    [Authorize(Roles = "Mentor")]
    [HttpPut("sessions/{sessionId}")]
    public async Task<IActionResult> UpdateSession(Guid sessionId, [FromBody] UpdateSessionRequest request)
    {
        try
        {
            var userId = GetCurrentUserId();

            var session = await _context.ProgramSessions
                .Include(s => s.Enrollment)
                .ThenInclude(e => e.Program)
                .FirstOrDefaultAsync(s => s.Id == sessionId);

            if (session == null)
            {
                return NotFound(new { error = "Session not found" });
            }

            if (session.Enrollment.Program.MentorId != userId)
            {
                return Forbid();
            }

            if (request.ScheduledTime.HasValue)
            {
                if (request.ScheduledTime.Value <= DateTime.UtcNow)
                {
                    return BadRequest(new { error = "Cannot schedule sessions in the past" });
                }
                session.ScheduledTime = request.ScheduledTime.Value;
            }

            if (request.DurationMinutes.HasValue && request.DurationMinutes.Value > 0)
            {
                session.DurationMinutes = request.DurationMinutes.Value;
            }

            if (!string.IsNullOrEmpty(request.MeetingLink))
            {
                session.MeetingLink = request.MeetingLink;
            }

            if (request.Notes != null)
            {
                session.Notes = request.Notes;
            }

            if (request.Status.HasValue)
            {
                session.Status = request.Status.Value;
            }

            await _context.SaveChangesAsync();

            await _notificationService.CreateSessionNotificationAsync(
                session.Enrollment.MenteeId,
                session.Enrollment.Program.Title,
                session.ScheduledTime,
                "Updated"
            );

            return Ok(session);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating session");
            return StatusCode(500, new { error = "Failed to update session" });
        }
    }

    [Authorize(Roles = "Mentor")]
    [HttpDelete("sessions/{sessionId}")]
    public async Task<IActionResult> DeleteSession(Guid sessionId)
    {
        try
        {
            var userId = GetCurrentUserId();

            var session = await _context.ProgramSessions
                .Include(s => s.Enrollment)
                .ThenInclude(e => e.Program)
                .FirstOrDefaultAsync(s => s.Id == sessionId);

            if (session == null)
            {
                return NotFound(new { error = "Session not found" });
            }

            if (session.Enrollment.Program.MentorId != userId)
            {
                return Forbid();
            }

            _context.ProgramSessions.Remove(session);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Session deleted successfully" });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting session");
            return StatusCode(500, new { error = "Failed to delete session" });
        }
    }
}

public class CreateSessionRequest
{
    public DateTime ScheduledTime { get; set; }
    public int DurationMinutes { get; set; }
    public string? MeetingLink { get; set; }
    public string? Notes { get; set; }
}

public class UpdateSessionRequest
{
    public DateTime? ScheduledTime { get; set; }
    public int? DurationMinutes { get; set; }
    public string? MeetingLink { get; set; }
    public string? Notes { get; set; }
    public SessionStatus? Status { get; set; }
}
