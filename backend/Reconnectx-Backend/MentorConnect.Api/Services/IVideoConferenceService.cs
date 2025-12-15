namespace MentorConnect.Api.Services;

public interface IVideoConferenceService
{
    string CreateMeetingRoom(Guid bookingId, string menteeName, string mentorName, DateTime startTime);
    string GetMeetingUrl(string roomName);
}