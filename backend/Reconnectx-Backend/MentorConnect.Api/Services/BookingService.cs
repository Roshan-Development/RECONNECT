// Services/BookingService.cs
using Microsoft.EntityFrameworkCore;
using MentorConnect.Api.Data;
using MentorConnect.Api.Models;

namespace MentorConnect.Api.Services;

public class BookingService
{
    private readonly AppDbContext _context;
    private readonly NotificationService _notificationService;
    private readonly IVideoConferenceService _videoConferenceService;
    private readonly ILogger<BookingService> _logger;
    private const int CREDITS_PER_BOOKING = 5;

    public BookingService(
        AppDbContext context, 
        NotificationService notificationService,
        IVideoConferenceService videoConferenceService,
        ILogger<BookingService> logger)
    {
        _context = context;
        _notificationService = notificationService;
        _videoConferenceService = videoConferenceService;
        _logger = logger;
    }

    public async Task<Booking> CreateBookingAsync(Guid menteeId, Guid mentorId, Guid slotId)
    {
        // Validate mentee
        var mentee = await _context.Users
            .Include(u => u.MenteeProfile)
            .FirstOrDefaultAsync(u => u.Id == menteeId && u.Role == UserRole.Mentee);
        
        if (mentee == null || mentee.MenteeProfile == null)
            throw new InvalidOperationException("Invalid mentee user.");

        // Validate mentor
        var mentor = await _context.Users
            .Include(u => u.MentorProfile)
            .FirstOrDefaultAsync(u => u.Id == mentorId && u.Role == UserRole.Mentor);
        
        if (mentor == null || mentor.MentorProfile == null)
            throw new InvalidOperationException("Invalid mentor.");

        if (!mentor.MentorProfile.IsApproved || mentor.Status != UserStatus.Active)
            throw new InvalidOperationException("Mentor is not approved or active.");

        // Validate slot
        var slot = await _context.AvailabilitySlots
            .FirstOrDefaultAsync(s => s.Id == slotId && s.MentorId == mentorId);

        if (slot == null)
            throw new InvalidOperationException("Slot not found.");

        if (slot.Status != SlotStatus.Available)
            throw new InvalidOperationException("Slot is not available.");

        // Check if slot is in the future
        if (slot.StartTime <= DateTime.UtcNow)
            throw new InvalidOperationException("Cannot book past slots.");

        // Create booking ID first
        var bookingId = Guid.NewGuid();

        // Create Jitsi Meet room
        var roomName = _videoConferenceService.CreateMeetingRoom(
            bookingId,
            mentee.FullName,
            mentor.FullName,
            slot.StartTime
        );
        var meetingUrl = _videoConferenceService.GetMeetingUrl(roomName);

        _logger.LogInformation($"Created video conference room: {roomName} for booking {bookingId}");

        // Create booking
        var booking = new Booking
        {
            Id = bookingId,
            MentorId = mentorId,
            MenteeId = menteeId,
            SlotId = slotId,
            Status = BookingStatus.Upcoming,
            MeetingLink = meetingUrl,
            CreditsAwarded = CREDITS_PER_BOOKING,
            CreatedAt = DateTime.UtcNow
        };

        _context.Bookings.Add(booking);

        // Update slot status
        slot.Status = SlotStatus.Booked;

        // Award credits to mentee
        mentee.MenteeProfile.Credits += CREDITS_PER_BOOKING;
        mentee.MenteeProfile.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        // Load navigation properties for notifications
        await _context.Entry(booking).Reference(b => b.Slot).LoadAsync();
        
        // Create notifications
        await _notificationService.CreateBookingNotificationsAsync(booking, mentor, mentee);

        _logger.LogInformation($"Booking {bookingId} created successfully. Meeting URL: {meetingUrl}");

        return booking;
    }
}