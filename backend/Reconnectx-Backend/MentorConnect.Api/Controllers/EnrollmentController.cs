using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MentorConnect.Api.Data;
using MentorConnect.Api.Models;
using System.Security.Claims;

namespace MentorConnect.Api.Controllers;

[ApiController]
[Route("api/enrollments")]
public class EnrollmentController : ControllerBase
{
    private readonly AppDbContext _context;

    public EnrollmentController(AppDbContext context)
    {
        _context = context;
    }

    [Authorize]
    [HttpPost("{programId}")]
    public async Task<IActionResult> Enroll(Guid programId)
    {
        var userId = Guid.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value!);
        
        var program = await _context.MentorshipPrograms.FindAsync(programId);
        if (program == null) return NotFound("Program not found");

        var existingEnrollment = await _context.ProgramEnrollments
            .FirstOrDefaultAsync(e => e.ProgramId == programId && e.MenteeId == userId);

        if (existingEnrollment != null)
            return BadRequest("Already enrolled in this program");

        var enrollment = new ProgramEnrollment
        {
            Id = Guid.NewGuid(),
            ProgramId = programId,
            MenteeId = userId,
            TotalSessions = program.DurationWeeks * program.SessionsPerWeek,
            Status = EnrollmentStatus.Active,
            StartDate = DateTime.UtcNow
        };

        _context.ProgramEnrollments.Add(enrollment);
        await _context.SaveChangesAsync();

        return Ok(enrollment);
    }

    [Authorize]
    [HttpGet("my")]
    public async Task<IActionResult> GetMyEnrollments()
    {
        var userId = Guid.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value!);

        var enrollments = await _context.ProgramEnrollments
            .Include(e => e.Program)
            .ThenInclude(p => p.Mentor)
            .Where(e => e.MenteeId == userId)
            .OrderByDescending(e => e.StartDate)
            .Select(e => new
            {
                e.Id,
                e.ProgramId,
                ProgramTitle = e.Program.Title,
                MentorName = e.Program.Mentor.FullName,
                MentorId = e.Program.MentorId,
                e.StartDate,
                e.Status,
                e.SessionsCompleted,
                e.TotalSessions,
                Progress = (double)e.SessionsCompleted / e.TotalSessions * 100
            })
            .ToListAsync();

        return Ok(enrollments);
    }

    [Authorize]
    [HttpGet("mentor")]
    public async Task<IActionResult> GetMentorEnrollments()
    {
        var userId = Guid.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value!);

        var enrollments = await _context.ProgramEnrollments
            .Include(e => e.Program)
            .Include(e => e.Mentee)
            .Where(e => e.Program.MentorId == userId)
            .OrderByDescending(e => e.StartDate)
            .Select(e => new
            {
                e.Id,
                e.ProgramId,
                ProgramTitle = e.Program.Title,
                MenteeName = e.Mentee.FullName,
                MenteeId = e.MenteeId,
                e.StartDate,
                e.Status,
                e.SessionsCompleted,
                e.TotalSessions,
                Progress = (double)e.SessionsCompleted / e.TotalSessions * 100
            })
            .ToListAsync();

        return Ok(enrollments);
    }

    [Authorize]
    [HttpPost("{enrollmentId}/progress")]
    public async Task<IActionResult> UpdateProgress(Guid enrollmentId)
    {
        var userId = Guid.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value!);
        
        var enrollment = await _context.ProgramEnrollments.FindAsync(enrollmentId);
        if (enrollment == null) return NotFound();

        if (enrollment.MenteeId != userId) return Forbid();

        if (enrollment.SessionsCompleted < enrollment.TotalSessions)
        {
            enrollment.SessionsCompleted++;
            
            if (enrollment.SessionsCompleted >= enrollment.TotalSessions)
            {
                enrollment.Status = EnrollmentStatus.Completed;
            }

            await _context.SaveChangesAsync();
        }

        return Ok(enrollment);
    }
}
