// Services/NotificationService.cs
using Microsoft.EntityFrameworkCore;
using MentorConnect.Api.Data;
using MentorConnect.Api.Models;

namespace MentorConnect.Api.Services;

public class NotificationService
{
    private readonly AppDbContext _context;

    public NotificationService(AppDbContext context)
    {
        _context = context;
    }

    public async Task CreateNotificationAsync(Guid userId, string type, string message)
    {
        var notification = new Notification
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            Type = type,
            Message = message,
            IsRead = false,
            CreatedAt = DateTime.UtcNow
        };

        _context.Notifications.Add(notification);
        await _context.SaveChangesAsync();
    }

    public async Task CreateBookingNotificationsAsync(Booking booking, User mentor, User mentee)
    {
        var slotStartTime = booking.Slot.StartTime.ToString("MMM dd, yyyy HH:mm UTC");

        // Notification for mentee
        await CreateNotificationAsync(
            mentee.Id,
            "BookingCreated",
            $"Your session with {mentor.FullName} has been booked for {slotStartTime}."
        );

        // Notification for mentor
        await CreateNotificationAsync(
            mentor.Id,
            "BookingCreated",
            $"New booking from {mentee.FullName} for {slotStartTime}."
        );

        // Notification for all admins
        var admins = _context.Users.Where(u => u.Role == UserRole.Admin).ToList();
        foreach (var admin in admins)
        {
            await CreateNotificationAsync(
                admin.Id,
                "BookingCreated",
                $"New booking between {mentee.FullName} and {mentor.FullName} for {slotStartTime}."
            );
        }
    }

    public async Task CreateMentorApprovalNotificationsAsync(User mentor, bool approved, string? reason = null)
    {
        var message = approved
            ? "Congratulations! Your mentor application has been approved. You can now receive bookings from mentees."
            : $"Your mentor application has been rejected. Reason: {reason ?? "Not specified"}";

        await CreateNotificationAsync(
            mentor.Id,
            approved ? "MentorApproved" : "MentorRejected",
            message
        );
    }

    public async Task CreateFeedbackNotificationAsync(Guid recipientId, string fromUserName, string type)
    {
        await CreateNotificationAsync(
            recipientId,
            "FeedbackReceived",
            $"{fromUserName} has submitted feedback about your session."
        );
    }

    public async Task CreateMentorRegistrationNotificationAsync(User mentor)
    {
        var admins = await _context.Users
            .Where(u => u.Role == UserRole.Admin)
            .ToListAsync();

        foreach (var admin in admins)
        {
            await CreateNotificationAsync(
                admin.Id,
                "MentorRegistration",
                $"New mentor application from {mentor.FullName}."
            );
        }
    }

    public async Task CreateSessionNotificationAsync(Guid menteeId, string programTitle, DateTime scheduledTime, string updateType = "Scheduled")
    {
        var message = updateType switch
        {
            "Scheduled" => $"New session scheduled for {programTitle} on {scheduledTime:MMM dd, yyyy HH:mm UTC}.",
            "Updated" => $"Session for {programTitle} has been rescheduled to {scheduledTime:MMM dd, yyyy HH:mm UTC}.",
            "Cancelled" => $"Session for {programTitle} on {scheduledTime:MMM dd, yyyy HH:mm UTC} has been cancelled.",
            _ => $"Update regarding your session for {programTitle}."
        };

        await CreateNotificationAsync(
            menteeId,
            "SessionUpdate",
            message
        );
    }
}
