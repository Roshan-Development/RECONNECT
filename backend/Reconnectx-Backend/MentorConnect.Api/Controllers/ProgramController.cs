using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MentorConnect.Api.Data;
using MentorConnect.Api.DTOs;
using MentorConnect.Api.Models;

namespace MentorConnect.Api.Controllers;

[ApiController]
[Route("api")]
public class ProgramController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly ILogger<ProgramController> _logger;

    public ProgramController(AppDbContext context, ILogger<ProgramController> logger)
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

    [Authorize(Roles = "Mentor")]
    [HttpPost("mentors/me/programs")]
    public async Task<IActionResult> CreateProgram([FromBody] CreateProgramRequest request)
    {
        try
        {
            var userId = GetCurrentUserId();

            // Validate duration
            if (request.DurationWeeks != 6 && request.DurationWeeks != 8 && request.DurationWeeks != 12)
            {
                return BadRequest(new ErrorResponse { Error = "Duration must be 6, 8, or 12 weeks" });
            }

            var program = new MentorshipProgram
            {
                Id = Guid.NewGuid(),
                MentorId = userId,
                Title = request.Title,
                Description = request.Description,
                DurationWeeks = request.DurationWeeks,
                SessionsPerWeek = request.SessionsPerWeek,
                Price = request.Price,
                SessionPlan = request.SessionPlan,
                Expectations = request.Expectations,
                CommunicationMethod = request.CommunicationMethod,
                CreatedAt = DateTime.UtcNow,
                IsActive = true
            };

            _context.MentorshipPrograms.Add(program);
            await _context.SaveChangesAsync();

            return Ok(new MentorshipProgramDto
            {
                Id = program.Id,
                MentorId = program.MentorId,
                Title = program.Title,
                Description = program.Description,
                DurationWeeks = program.DurationWeeks,
                SessionsPerWeek = program.SessionsPerWeek,
                Price = program.Price,
                SessionPlan = program.SessionPlan,
                Expectations = program.Expectations,
                CommunicationMethod = program.CommunicationMethod,
                IsActive = program.IsActive,
                CreatedAt = program.CreatedAt
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating program");
            return StatusCode(500, new ErrorResponse { Error = "Failed to create program", Details = ex.Message });
        }
    }

    [Authorize(Roles = "Mentor")]
    [HttpGet("mentors/me/programs")]
    public async Task<IActionResult> GetMyPrograms()
    {
        try
        {
            var userId = GetCurrentUserId();

            var programs = await _context.MentorshipPrograms
                .Where(p => p.MentorId == userId)
                .OrderByDescending(p => p.CreatedAt)
                .ToListAsync();

            var dtos = programs.Select(p => new MentorshipProgramDto
            {
                Id = p.Id,
                MentorId = p.MentorId,
                Title = p.Title,
                Description = p.Description,
                DurationWeeks = p.DurationWeeks,
                SessionsPerWeek = p.SessionsPerWeek,
                Price = p.Price,
                SessionPlan = p.SessionPlan,
                Expectations = p.Expectations,
                CommunicationMethod = p.CommunicationMethod,
                IsActive = p.IsActive,
                CreatedAt = p.CreatedAt
            }).ToList();

            return Ok(dtos);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting mentor programs");
            return StatusCode(500, new ErrorResponse { Error = "Failed to get programs", Details = ex.Message });
        }
    }

    [Authorize(Roles = "Mentor")]
    [HttpDelete("mentors/me/programs/{id}")]
    public async Task<IActionResult> DeleteProgram(Guid id)
    {
        try
        {
            var userId = GetCurrentUserId();

            var program = await _context.MentorshipPrograms
                .FirstOrDefaultAsync(p => p.Id == id && p.MentorId == userId);

            if (program == null)
            {
                return NotFound(new ErrorResponse { Error = "Program not found" });
            }

            _context.MentorshipPrograms.Remove(program);
            await _context.SaveChangesAsync();

            return Ok(new SuccessResponse { Message = "Program deleted successfully" });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting program");
            return StatusCode(500, new ErrorResponse { Error = "Failed to delete program", Details = ex.Message });
        }
    }

    [HttpGet("programs")]
    public async Task<IActionResult> GetAllPrograms([FromQuery] string? search)
    {
        try
        {
            var query = _context.MentorshipPrograms
                .Include(p => p.Mentor)
                .ThenInclude(m => m.MentorProfile)
                .Where(p => p.IsActive);

            if (!string.IsNullOrWhiteSpace(search))
            {
                var searchTerm = search.ToLower();
                query = query.Where(p => 
                    p.Title.ToLower().Contains(searchTerm) || 
                    p.Description.ToLower().Contains(searchTerm) ||
                    p.Mentor.FullName.ToLower().Contains(searchTerm));
            }

            var programs = await query
                .OrderByDescending(p => p.CreatedAt)
                .ToListAsync();

            var dtos = programs.Select(p => new MentorshipProgramDto
            {
                Id = p.Id,
                MentorId = p.MentorId,
                Title = p.Title,
                Description = p.Description,
                DurationWeeks = p.DurationWeeks,
                SessionsPerWeek = p.SessionsPerWeek,
                Price = p.Price,
                SessionPlan = p.SessionPlan,
                Expectations = p.Expectations,
                CommunicationMethod = p.CommunicationMethod,
                IsActive = p.IsActive,
                CreatedAt = p.CreatedAt,
                MentorName = p.Mentor.FullName,
                MentorHeadline = p.Mentor.MentorProfile?.Headline,
                MentorProfileImage = p.Mentor.ProfileImageUrl
            }).ToList();

            return Ok(dtos);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting all programs");
            return StatusCode(500, new ErrorResponse { Error = "Failed to get programs", Details = ex.Message });
        }
    }
}
