namespace MentorConnect.Api.Services;

public interface IImageService
{
    Task<string?> SaveBase64ImageAsync(string? base64Image, string userId);
}