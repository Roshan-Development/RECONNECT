using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MentorConnect.Api.Data;
using MentorConnect.Api.Models;

namespace MentorConnect.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/search")]
public class SearchController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly ILogger<SearchController> _logger;

    public SearchController(AppDbContext context, ILogger<SearchController> logger)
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

    [HttpPost("history")]
    public async Task<IActionResult> AddSearchHistory([FromBody] SearchHistoryRequest request)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(request.Query))
            {
                return BadRequest(new { Error = "Search query cannot be empty" });
            }

            var userId = GetCurrentUserId();

            var searchHistory = new SearchHistory
            {
                Id = Guid.NewGuid(),
                UserId = userId,
                SearchQuery = request.Query.Trim(),
                CreatedAt = DateTime.UtcNow
            };

            _context.SearchHistories.Add(searchHistory);
            await _context.SaveChangesAsync();

            return Ok(new { Message = "Search history saved" });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error saving search history");
            return StatusCode(500, new { Error = "Failed to save search history" });
        }
    }

    [HttpGet("history")]
    public async Task<IActionResult> GetSearchHistory()
    {
        try
        {
            var userId = GetCurrentUserId();

            var history = await _context.SearchHistories
                .Where(sh => sh.UserId == userId)
                .OrderByDescending(sh => sh.CreatedAt)
                .Take(20)
                .Select(sh => new 
                {
                    sh.Id,
                    sh.SearchQuery,
                    sh.CreatedAt
                })
                .ToListAsync();

            return Ok(history);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving search history");
            return StatusCode(500, new { Error = "Failed to retrieve search history" });
        }
    }
}

public class SearchHistoryRequest
{
    public string Query { get; set; } = string.Empty;
}
