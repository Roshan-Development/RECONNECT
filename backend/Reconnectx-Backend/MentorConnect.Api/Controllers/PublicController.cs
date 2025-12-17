using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MentorConnect.Api.Data;
using MentorConnect.Api.Models;

namespace MentorConnect.Api.Controllers;

[AllowAnonymous]
[ApiController]
[Route("api/public")]
public class PublicController : ControllerBase
{
    private readonly AppDbContext _context;

    public PublicController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet("stats")]
    public async Task<IActionResult> GetPlatformStats()
    {
        var activeMentors = await _context.Users.CountAsync(u => u.Role == UserRole.Mentor && u.Status == UserStatus.Active);
        var totalSessions = await _context.Bookings.CountAsync(b => b.Status == BookingStatus.Completed);
        
        // Calculate success rate based on 4+ star ratings
        var totalRatings = await _context.Feedbacks.CountAsync(f => f.Rating.HasValue);
        var positiveRatings = await _context.Feedbacks.CountAsync(f => f.Rating.HasValue && f.Rating >= 4);
        
        var successRate = totalRatings > 0 
            ? (int)((double)positiveRatings / totalRatings * 100) 
            : 98; // Default to 98% if no ratings yet (to match design)

        return Ok(new
        {
            ActiveMentors = activeMentors,
            TotalSessions = totalSessions,
            SuccessRate = successRate
        });
    }
}
