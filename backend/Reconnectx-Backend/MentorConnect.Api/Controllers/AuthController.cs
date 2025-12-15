// Controllers/AuthController.cs
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MentorConnect.Api.Data;
using MentorConnect.Api.DTOs;
using MentorConnect.Api.Models;
using MentorConnect.Api.Services;

namespace MentorConnect.Api.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IPasswordHasher _passwordHasher;
    private readonly ITokenService _tokenService;
    private readonly IImageService _imageService;
    private readonly NotificationService _notificationService;

    public AuthController(AppDbContext context, IPasswordHasher passwordHasher, ITokenService tokenService, IImageService imageService, NotificationService notificationService)
    {
        _context = context;
        _passwordHasher = passwordHasher;
        _tokenService = tokenService;
        _imageService = imageService;
        _notificationService = notificationService;
    }

    [HttpPost("register/mentee")]
    public async Task<IActionResult> RegisterMentee([FromBody] RegisterMenteeRequest request)
    {
        try
        {
            // Validate input
            if (string.IsNullOrWhiteSpace(request.Email) || string.IsNullOrWhiteSpace(request.Password))
            {
                return BadRequest(new ErrorResponse { Error = "Email and password are required" });
            }

            if (string.IsNullOrWhiteSpace(request.FullName))
            {
                return BadRequest(new ErrorResponse { Error = "Full name is required" });
            }

            // Check if user exists
            if (await _context.Users.AnyAsync(u => u.Email == request.Email))
            {
                return BadRequest(new ErrorResponse { Error = "Email already registered" });
            }

            // Create user ID first
            var userId = Guid.NewGuid();

            // Save profile image if provided
            string? profileImageUrl = null;
            if (!string.IsNullOrWhiteSpace(request.ProfileImage))
            {
                profileImageUrl = await _imageService.SaveBase64ImageAsync(request.ProfileImage, userId.ToString());
            }

            // Create user
            var user = new User
            {
                Id = userId,
                FullName = request.FullName,
                Email = request.Email,
                PasswordHash = _passwordHasher.HashPassword(request.Password),
                ProfileImageUrl = profileImageUrl,
                Role = UserRole.Mentee,
                Status = UserStatus.Active,
                CreatedAt = DateTime.UtcNow
            };

            _context.Users.Add(user);

            // Create mentee profile
            var profile = new MenteeProfile
            {
                Id = Guid.NewGuid(),
                UserId = user.Id,
                CurrentRole = request.CurrentRole ?? "",
                TargetRole = request.TargetRole ?? "",
                TargetCompany = request.TargetCompany ?? "",
                Goals = request.Goals ?? "",
                Credits = 0,
                CreatedAt = DateTime.UtcNow
            };

            _context.MenteeProfiles.Add(profile);
            await _context.SaveChangesAsync();

            var token = _tokenService.GenerateToken(user);

            return Ok(new LoginResponse
            {
                Token = token,
                UserId = user.Id,
                FullName = user.FullName,
                Email = user.Email,
                Role = user.Role.ToString(),
                Status = user.Status.ToString(),
                ProfileImageUrl = user.ProfileImageUrl
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new ErrorResponse { Error = "Registration failed", Details = ex.Message });
        }
    }

    [HttpPost("register/mentor")]
    public async Task<IActionResult> RegisterMentor([FromBody] RegisterMentorRequest request)
    {
        try
        {
            // Validate input
            if (string.IsNullOrWhiteSpace(request.Email) || string.IsNullOrWhiteSpace(request.Password))
            {
                return BadRequest(new ErrorResponse { Error = "Email and password are required" });
            }

            if (string.IsNullOrWhiteSpace(request.FullName))
            {
                return BadRequest(new ErrorResponse { Error = "Full name is required" });
            }

            // Check if user exists
            if (await _context.Users.AnyAsync(u => u.Email == request.Email))
            {
                return BadRequest(new ErrorResponse { Error = "Email already registered" });
            }

            // Create user ID first
            var userId = Guid.NewGuid();

            // Save profile image if provided
            string? profileImageUrl = null;
            if (!string.IsNullOrWhiteSpace(request.ProfileImage))
            {
                profileImageUrl = await _imageService.SaveBase64ImageAsync(request.ProfileImage, userId.ToString());
            }

            // Create user with Pending status
            var user = new User
            {
                Id = userId,
                FullName = request.FullName,
                Email = request.Email,
                PasswordHash = _passwordHasher.HashPassword(request.Password),
                ProfileImageUrl = profileImageUrl,
                Role = UserRole.Mentor,
                Status = UserStatus.Pending,
                CreatedAt = DateTime.UtcNow
            };

            _context.Users.Add(user);

            // Create mentor profile
            var profile = new MentorProfile
            {
                Id = Guid.NewGuid(),
                UserId = user.Id,
                Headline = request.Headline ?? "",
                ExpertiseCsv = request.Expertise ?? "",
                Company = request.Company ?? "",
                YearsExperience = request.YearsExperience,
                Age = request.Age,
                PricePerSession = request.PricePerSession,
                MinSalary = request.MinSalary,
                MaxSalary = request.MaxSalary,
                Bio = request.Bio,
                LinkedInUrl = request.LinkedInUrl,
                GitHubUrl = request.GitHubUrl,
                IsApproved = false,
                CreatedAt = DateTime.UtcNow
            };

            _context.MentorProfiles.Add(profile);
            await _context.SaveChangesAsync();

            // Notify admins about new mentor application
            await _notificationService.CreateMentorRegistrationNotificationAsync(user);

            var token = _tokenService.GenerateToken(user);

            return Ok(new LoginResponse
            {
                Token = token,
                UserId = user.Id,
                FullName = user.FullName,
                Email = user.Email,
                Role = user.Role.ToString(),
                Status = user.Status.ToString()
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new ErrorResponse { Error = "Registration failed", Details = ex.Message });
        }
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest request)
    {
        try
        {
            // Validate input
            if (string.IsNullOrWhiteSpace(request.Email) || string.IsNullOrWhiteSpace(request.Password))
            {
                return BadRequest(new ErrorResponse { Error = "Email and password are required" });
            }

            // Find user
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == request.Email);

            if (user == null || !_passwordHasher.VerifyPassword(request.Password, user.PasswordHash))
            {
                return Unauthorized(new ErrorResponse { Error = "Invalid email or password" });
            }

            var token = _tokenService.GenerateToken(user);

            return Ok(new LoginResponse
            {
                Token = token,
                UserId = user.Id,
                FullName = user.FullName,
                Email = user.Email,
                Role = user.Role.ToString(),
                Status = user.Status.ToString(),
                ProfileImageUrl = user.ProfileImageUrl
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new ErrorResponse { Error = "Login failed", Details = ex.Message });
        }
    }

    [Authorize]
    [HttpGet("me")]
    public async Task<IActionResult> GetCurrentUser()
    {
        try
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userIdClaim) || !Guid.TryParse(userIdClaim, out var userId))
            {
                return Unauthorized(new ErrorResponse { Error = "Invalid token" });
            }

            var user = await _context.Users
                .Include(u => u.MenteeProfile)
                .Include(u => u.MentorProfile)
                .FirstOrDefaultAsync(u => u.Id == userId);

            if (user == null)
            {
                return NotFound(new ErrorResponse { Error = "User not found" });
            }

            object? profile = null;

            if (user.Role == UserRole.Mentee && user.MenteeProfile != null)
            {
                profile = new MenteeProfileDto
                {
                    Id = user.MenteeProfile.Id,
                    UserId = user.MenteeProfile.UserId,
                    CurrentRole = user.MenteeProfile.CurrentRole,
                    TargetRole = user.MenteeProfile.TargetRole,
                    TargetCompany = user.MenteeProfile.TargetCompany,
                    Goals = user.MenteeProfile.Goals
                };
            }
            else if (user.Role == UserRole.Mentor && user.MentorProfile != null)
            {
                profile = new MentorProfileDto
                {
                    Id = user.MentorProfile.Id,
                    UserId = user.MentorProfile.UserId,
                    Headline = user.MentorProfile.Headline,
                    ExpertiseCsv = user.MentorProfile.ExpertiseCsv,
                    Company = user.MentorProfile.Company,
                    YearsExperience = user.MentorProfile.YearsExperience,
                    PricePerSession = user.MentorProfile.PricePerSession,
                    IsApproved = user.MentorProfile.IsApproved
                };
            }

            return Ok(new UserProfileResponse
            {
                UserId = user.Id,
                FullName = user.FullName,
                Email = user.Email,
                Role = user.Role.ToString(),
                Status = user.Status.ToString(),
                ProfileImageUrl = user.ProfileImageUrl,
                Profile = profile
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new ErrorResponse { Error = "Failed to get user", Details = ex.Message });
        }
    }
}