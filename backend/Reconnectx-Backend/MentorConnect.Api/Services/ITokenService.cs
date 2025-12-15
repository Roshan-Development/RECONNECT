// Services/ITokenService.cs
using MentorConnect.Api.Models;

namespace MentorConnect.Api.Services;

public interface ITokenService
{
    string GenerateToken(User user);
}