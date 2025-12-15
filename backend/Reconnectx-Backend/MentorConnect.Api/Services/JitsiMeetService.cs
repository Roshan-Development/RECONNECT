namespace MentorConnect.Api.Services;

public class JitsiMeetService : IVideoConferenceService
{
    private const string JITSI_DOMAIN = "meet.jit.si";
    private readonly ILogger<JitsiMeetService> _logger;

    public JitsiMeetService(ILogger<JitsiMeetService> logger)
    {
        _logger = logger;
    }

    /// <summary>
    /// Creates a unique Jitsi Meet room name for a booking
    /// </summary>
    public string CreateMeetingRoom(Guid bookingId, string menteeName, string mentorName, DateTime startTime)
    {
        // Create a unique, readable room name
        // Format: MentorConnect-{BookingId}-{Date}
        var dateStr = startTime.ToString("yyyyMMdd-HHmm");
        var roomName = $"MentorConnect-{bookingId.ToString().Substring(0, 8)}-{dateStr}";
        
        _logger.LogInformation($"Created Jitsi room: {roomName} for {menteeName} and {mentorName}");
        
        return roomName;
    }

    /// <summary>
    /// Gets the full Jitsi Meet URL for a room
    /// </summary>
    public string GetMeetingUrl(string roomName)
    {
        // Jitsi Meet URL format: https://meet.jit.si/RoomName
        var url = $"https://{JITSI_DOMAIN}/{roomName}";
        
        _logger.LogInformation($"Generated meeting URL: {url}");
        
        return url;
    }
}