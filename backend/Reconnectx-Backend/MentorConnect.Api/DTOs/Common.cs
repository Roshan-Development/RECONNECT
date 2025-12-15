// DTOs/Common.cs
namespace MentorConnect.Api.DTOs;

public class ErrorResponse
{
    public string Error { get; set; } = string.Empty;
    public string? Details { get; set; }
}

public class SuccessResponse
{
    public string Message { get; set; } = string.Empty;
    public object? Data { get; set; }
}
