// Data/AppDbContext.cs
using Microsoft.EntityFrameworkCore;
using MentorConnect.Api.Models;

namespace MentorConnect.Api.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<User> Users { get; set; }
    public DbSet<MenteeProfile> MenteeProfiles { get; set; }
    public DbSet<MentorProfile> MentorProfiles { get; set; }
    public DbSet<AvailabilitySlot> AvailabilitySlots { get; set; }
    public DbSet<Booking> Bookings { get; set; }
    public DbSet<Feedback> Feedbacks { get; set; }
    public DbSet<Notification> Notifications { get; set; }
    public DbSet<AdminAction> AdminActions { get; set; }

    public DbSet<MentorshipProgram> MentorshipPrograms { get; set; }
    public DbSet<ProgramEnrollment> ProgramEnrollments { get; set; }
    public DbSet<ProgramSession> ProgramSessions { get; set; }

    public DbSet<TestAttempt> TestAttempts { get; set; }
    public DbSet<ProgrammingAttemptProblem> ProgrammingAttemptProblems { get; set; }
    public DbSet<MCQAttemptAnswer> MCQAttemptAnswers { get; set; }
    public DbSet<SearchHistory> SearchHistories { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // User Configuration
        modelBuilder.Entity<User>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.Email).IsUnique();
            entity.Property(e => e.Email).IsRequired().HasMaxLength(255);
            entity.Property(e => e.FullName).IsRequired().HasMaxLength(255);
            entity.Property(e => e.PasswordHash).IsRequired();
            entity.Property(e => e.ProfileImageUrl).HasMaxLength(500);
            entity.Property(e => e.Role).IsRequired();
            entity.Property(e => e.Status).IsRequired();
            entity.Property(e => e.CreatedAt).IsRequired();
        });

        // MenteeProfile Configuration
        modelBuilder.Entity<MenteeProfile>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.UserId).IsUnique();
            entity.Property(e => e.CurrentRole).HasMaxLength(255);
            entity.Property(e => e.TargetRole).HasMaxLength(255);
            entity.Property(e => e.TargetCompany).HasMaxLength(255);
            entity.Property(e => e.Goals).HasMaxLength(2000);
            entity.Property(e => e.Credits).IsRequired();
            
            entity.HasOne(e => e.User)
                .WithOne(u => u.MenteeProfile)
                .HasForeignKey<MenteeProfile>(e => e.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // MentorProfile Configuration
        modelBuilder.Entity<MentorProfile>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.UserId).IsUnique();
            entity.Property(e => e.Headline).HasMaxLength(500);
            entity.Property(e => e.ExpertiseCsv).HasMaxLength(1000);
            entity.Property(e => e.Company).HasMaxLength(255);
            entity.Property(e => e.YearsExperience).IsRequired();
            entity.Property(e => e.Age).IsRequired();
            entity.Property(e => e.PricePerSession).HasColumnType("numeric(18,2)").IsRequired();
            entity.Property(e => e.MinSalary).HasColumnType("numeric(18,2)").IsRequired();
            entity.Property(e => e.MaxSalary).HasColumnType("numeric(18,2)").IsRequired();
            entity.Property(e => e.Bio).HasMaxLength(2000);
            entity.Property(e => e.LinkedInUrl).HasMaxLength(500);
            entity.Property(e => e.GitHubUrl).HasMaxLength(500);
            entity.Property(e => e.IsApproved).IsRequired();
            
            entity.HasOne(e => e.User)
                .WithOne(u => u.MentorProfile)
                .HasForeignKey<MentorProfile>(e => e.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // AvailabilitySlot Configuration
        modelBuilder.Entity<AvailabilitySlot>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.StartTime).IsRequired();
            entity.Property(e => e.EndTime).IsRequired();
            entity.Property(e => e.Status).IsRequired();
            entity.Property(e => e.CreatedAt).IsRequired();
            
            entity.HasOne(e => e.Mentor)
                .WithMany(u => u.AvailabilitySlots)
                .HasForeignKey(e => e.MentorId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // Booking Configuration
        modelBuilder.Entity<Booking>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.SlotId).IsUnique();
            entity.Property(e => e.Status).IsRequired();
            entity.Property(e => e.MeetingLink).HasMaxLength(500);
            entity.Property(e => e.CreditsAwarded).IsRequired();
            entity.Property(e => e.CreatedAt).IsRequired();
            
            entity.HasOne(e => e.Mentor)
                .WithMany(u => u.MentorBookings)
                .HasForeignKey(e => e.MentorId)
                .OnDelete(DeleteBehavior.Restrict);
                
            entity.HasOne(e => e.Mentee)
                .WithMany(u => u.MenteeBookings)
                .HasForeignKey(e => e.MenteeId)
                .OnDelete(DeleteBehavior.Restrict);
                
            entity.HasOne(e => e.Slot)
                .WithOne(s => s.Booking)
                .HasForeignKey<Booking>(e => e.SlotId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // Feedback Configuration
        modelBuilder.Entity<Feedback>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.RoleOfAuthor).IsRequired();
            entity.Property(e => e.Comment).HasMaxLength(2000);
            entity.Property(e => e.CreatedAt).IsRequired();
            
            entity.HasOne(e => e.Booking)
                .WithMany(b => b.Feedbacks)
                .HasForeignKey(e => e.BookingId)
                .OnDelete(DeleteBehavior.Cascade);
                
            entity.HasOne(e => e.FromUser)
                .WithMany(u => u.FeedbacksGiven)
                .HasForeignKey(e => e.FromUserId)
                .OnDelete(DeleteBehavior.Restrict);
                
            entity.HasOne(e => e.ToUser)
                .WithMany(u => u.FeedbacksReceived)
                .HasForeignKey(e => e.ToUserId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // Notification Configuration
        modelBuilder.Entity<Notification>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Type).IsRequired().HasMaxLength(100);
            entity.Property(e => e.Message).IsRequired().HasMaxLength(1000);
            entity.Property(e => e.IsRead).IsRequired();
            entity.Property(e => e.CreatedAt).IsRequired();
            
            entity.HasOne(e => e.User)
                .WithMany(u => u.Notifications)
                .HasForeignKey(e => e.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // AdminAction Configuration
        modelBuilder.Entity<AdminAction>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.ActionType).IsRequired();
            entity.Property(e => e.Reason).HasMaxLength(1000);
            entity.Property(e => e.CreatedAt).IsRequired();
            
            entity.HasOne(e => e.Admin)
                .WithMany(u => u.AdminActionsPerformed)
                .HasForeignKey(e => e.AdminId)
                .OnDelete(DeleteBehavior.Restrict);
                
            entity.HasOne(e => e.TargetUser)
                .WithMany(u => u.AdminActionsReceived)
                .HasForeignKey(e => e.TargetUserId)
                .OnDelete(DeleteBehavior.Restrict);
        });



        // MentorshipProgram Configuration
        modelBuilder.Entity<MentorshipProgram>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Title).IsRequired().HasMaxLength(100);
            entity.Property(e => e.Description).IsRequired().HasMaxLength(1000);
            entity.Property(e => e.DurationWeeks).IsRequired();
            entity.Property(e => e.SessionsPerWeek).IsRequired();
            entity.Property(e => e.Price).HasColumnType("numeric(18,2)").IsRequired();
            entity.Property(e => e.CreatedAt).IsRequired();
            entity.Property(e => e.IsActive).IsRequired();

            entity.HasOne(e => e.Mentor)
                .WithMany()
                .HasForeignKey(e => e.MentorId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // ProgramEnrollment Configuration
        modelBuilder.Entity<ProgramEnrollment>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Status).HasConversion<string>();
            entity.HasOne(e => e.Program)
                .WithMany()
                .HasForeignKey(e => e.ProgramId);
            entity.HasOne(e => e.Mentee)
                .WithMany()
                .HasForeignKey(e => e.MenteeId);
        });

        // ProgramSession Configuration
        modelBuilder.Entity<ProgramSession>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Status).HasConversion<string>();
            entity.HasOne(e => e.Enrollment)
                .WithMany()
                .HasForeignKey(e => e.EnrollmentId)
                .OnDelete(DeleteBehavior.Cascade);
        });
        // TestAttempt Configuration
        modelBuilder.Entity<TestAttempt>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.UserId);
            entity.Property(e => e.Mode).HasConversion<string>();
            entity.Property(e => e.Difficulty).HasConversion<string>();
            entity.Property(e => e.Status).HasConversion<string>();
            
            entity.HasOne(e => e.User)
                .WithMany()
                .HasForeignKey(e => e.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // ProgrammingAttemptProblem Configuration
        modelBuilder.Entity<ProgrammingAttemptProblem>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.TestAttemptId);
            entity.Property(e => e.TestcaseResultsJson).HasColumnType("jsonb");
            
            entity.HasOne(e => e.TestAttempt)
                .WithMany(t => t.ProgrammingProblems)
                .HasForeignKey(e => e.TestAttemptId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // MCQAttemptAnswer Configuration
        modelBuilder.Entity<MCQAttemptAnswer>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.TestAttemptId);
            entity.Property(e => e.QuestionDataJson).HasColumnType("jsonb");
            
            entity.HasOne(e => e.TestAttempt)
                .WithMany(t => t.MCQAnswers)
                .HasForeignKey(e => e.TestAttemptId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // SearchHistory Configuration
        modelBuilder.Entity<SearchHistory>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.UserId);
            entity.Property(e => e.SearchQuery).IsRequired().HasMaxLength(500);
            entity.Property(e => e.CreatedAt).IsRequired();

            entity.HasOne(e => e.User)
                .WithMany()
                .HasForeignKey(e => e.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });
    }
}