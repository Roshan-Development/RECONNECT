// Services/ImageService.cs
namespace MentorConnect.Api.Services;

public class ImageService : IImageService
{
    private readonly string _uploadPath;
    private readonly ILogger<ImageService> _logger;

    public ImageService(IWebHostEnvironment environment, ILogger<ImageService> logger)
    {
        _uploadPath = Path.Combine(environment.ContentRootPath, "wwwroot", "uploads", "profiles");
        _logger = logger;
        
        // Ensure directory exists
        if (!Directory.Exists(_uploadPath))
        {
            Directory.CreateDirectory(_uploadPath);
            _logger.LogInformation($"Created upload directory: {_uploadPath}");
        }
    }

    public async Task<string?> SaveBase64ImageAsync(string? base64Image, string userId)
    {
        if (string.IsNullOrWhiteSpace(base64Image))
        {
            _logger.LogInformation("No image provided");
            return null;
        }

        try
        {
            // Extract base64 data (remove data:image/png;base64, prefix if exists)
            var base64Data = base64Image;
            if (base64Image.Contains(","))
            {
                base64Data = base64Image.Split(',')[1];
            }

            var imageBytes = Convert.FromBase64String(base64Data);
            
            // Generate unique filename
            var fileName = $"{userId}_{Guid.NewGuid()}.jpg";
            var filePath = Path.Combine(_uploadPath, fileName);

            // Save file
            await File.WriteAllBytesAsync(filePath, imageBytes);
            
            _logger.LogInformation($"Image saved successfully: {filePath}");

            // Return relative URL
            return $"/uploads/profiles/{fileName}";
        }
        catch (Exception ex)
        {
            _logger.LogError($"Error saving image: {ex.Message}");
            return null;
        }
    }
}