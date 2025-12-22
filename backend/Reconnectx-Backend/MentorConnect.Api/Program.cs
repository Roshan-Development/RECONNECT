using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using MentorConnect.Api.Data;
using MentorConnect.Api.Models;
using MentorConnect.Api.Services;

var builder = WebApplication.CreateBuilder(args);

// Configure Kestrel to listen on port 5000 for Elastic Beanstalk
builder.WebHost.UseUrls("http://0.0.0.0:5000");

// Enable legacy timestamp behavior for Npgsql to handle DateTimeKind.Unspecified
AppContext.SetSwitch("Npgsql.EnableLegacyTimestampBehavior", true);

// Build connection string from Elastic Beanstalk RDS environment variables or appsettings.json
string connectionString;
var rdsHostname = Environment.GetEnvironmentVariable("RDS_HOSTNAME");

if (!string.IsNullOrEmpty(rdsHostname))
{
    // Use Elastic Beanstalk RDS environment variables
    var rdsPort = Environment.GetEnvironmentVariable("RDS_PORT") ?? "5432";
    var rdsDbName = Environment.GetEnvironmentVariable("RDS_DB_NAME") ?? "ebdb";
    var rdsUsername = Environment.GetEnvironmentVariable("RDS_USERNAME");
    var rdsPassword = Environment.GetEnvironmentVariable("RDS_PASSWORD");
    
    connectionString = $"Host={rdsHostname};Port={rdsPort};Database={rdsDbName};Username={rdsUsername};Password={rdsPassword}";
    Console.WriteLine($"[AWS RDS] Connected to: {rdsHostname}/{rdsDbName}");
}
else
{
    // Fallback to appsettings.json for local development
    connectionString = builder.Configuration.GetConnectionString("DefaultConnection") 
        ?? throw new InvalidOperationException("Connection string 'DefaultConnection' not found.");
    Console.WriteLine("[LOCAL] Using appsettings.json connection");
}

// Add DbContext with PostgreSQL
builder.Services.AddDbContext<AppDbContext>(options =>
{
    options.UseNpgsql(connectionString, npgsqlOptions =>
        npgsqlOptions.EnableRetryOnFailure(5, TimeSpan.FromSeconds(10), null)
    );
});


// Add JWT Authentication
var jwtSettings = builder.Configuration.GetSection("JwtSettings");
var secretKey = jwtSettings["SecretKey"] ?? "YourSuperSecretKeyForMentorConnect2024!@#$";
var key = Encoding.ASCII.GetBytes(secretKey);

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.RequireHttpsMetadata = false;
    options.SaveToken = true;
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(key),
        ValidateIssuer = false,
        ValidateAudience = false,
        ClockSkew = TimeSpan.Zero
    };
});

builder.Services.AddAuthorization();

// Register Services
builder.Services.AddScoped<ITokenService, TokenService>();
builder.Services.AddScoped<IPasswordHasher, PasswordHasher>();
builder.Services.AddScoped<IImageService, ImageService>();
builder.Services.AddScoped<IVideoConferenceService, JitsiMeetService>();
builder.Services.AddScoped<BookingService>();
builder.Services.AddScoped<NotificationService>();
builder.Services.AddScoped<CodeExecutionService>();
builder.Services.AddScoped<TestService>();

// Add HTTP Client for Gemini AI Service with extended timeout
builder.Services.AddHttpClient<GeminiAiService>(client =>
{
    client.Timeout = TimeSpan.FromMinutes(5);
});
builder.Services.AddScoped<GeminiAiService>();

// Add Resume Builder Service (completely isolated from other AI features)
builder.Services.AddHttpClient<ResumeBuilderService>(client =>
{
    client.Timeout = TimeSpan.FromMinutes(5);
});
builder.Services.AddScoped<ResumeBuilderService>();

// Add Controllers
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.PropertyNameCaseInsensitive = true;
        options.JsonSerializerOptions.Converters.Add(new System.Text.Json.Serialization.JsonStringEnumConverter());
    });

// Add Swagger
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo { Title = "MentorConnect API", Version = "v1" });
    
    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Description = "JWT Authorization header using the Bearer scheme. Enter 'Bearer' [space] and then your token in the text input below.",
        Name = "Authorization",
        In = ParameterLocation.Header,
        Type = SecuritySchemeType.ApiKey,
        Scheme = "Bearer"
    });
    
    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference
                {
                    Type = ReferenceType.SecurityScheme,
                    Id = "Bearer"
                }
            },
            Array.Empty<string>()
        }
    });
});

// Add CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

var app = builder.Build();

// Seed database and apply migrations
using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;
    var context = services.GetRequiredService<AppDbContext>();
    var passwordHasher = services.GetRequiredService<IPasswordHasher>();
    var logger = services.GetRequiredService<ILogger<Program>>();
    
    try
    {
        // Apply migrations
        logger.LogInformation("Ensuring database is created...");
        context.Database.EnsureCreated();
        logger.LogInformation("Database created successfully.");

        // Manual migration for MentorshipPrograms and Enrollments
        try 
        {
            context.Database.ExecuteSqlRaw(@"
                CREATE TABLE IF NOT EXISTS ""MentorshipPrograms"" (
                    ""Id"" uuid NOT NULL,
                    ""MentorId"" uuid NOT NULL,
                    ""Title"" character varying(100) NOT NULL,
                    ""Description"" character varying(1000) NOT NULL,
                    ""DurationWeeks"" integer NOT NULL,
                    ""SessionsPerWeek"" integer NOT NULL,
                    ""Price"" numeric(18,2) NOT NULL,
                    ""CreatedAt"" timestamp with time zone NOT NULL,
                    ""IsActive"" boolean NOT NULL,
                    ""SessionPlan"" character varying(2000) DEFAULT '' NOT NULL,
                    ""Expectations"" character varying(1000) DEFAULT '' NOT NULL,
                    ""CommunicationMethod"" character varying(500) DEFAULT '' NOT NULL,
                    CONSTRAINT ""PK_MentorshipPrograms"" PRIMARY KEY (""Id""),
                    CONSTRAINT ""FK_MentorshipPrograms_Users_MentorId"" FOREIGN KEY (""MentorId"") REFERENCES ""Users"" (""Id"") ON DELETE CASCADE
                );
                
                CREATE INDEX IF NOT EXISTS ""IX_MentorshipPrograms_MentorId"" ON ""MentorshipPrograms"" (""MentorId"");

                DO $$
                BEGIN
                    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='MentorshipPrograms' AND column_name='SessionPlan') THEN
                        ALTER TABLE ""MentorshipPrograms"" ADD COLUMN ""SessionPlan"" character varying(2000) DEFAULT '' NOT NULL;
                    END IF;
                    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='MentorshipPrograms' AND column_name='Expectations') THEN
                        ALTER TABLE ""MentorshipPrograms"" ADD COLUMN ""Expectations"" character varying(1000) DEFAULT '' NOT NULL;
                    END IF;
                    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='MentorshipPrograms' AND column_name='CommunicationMethod') THEN
                        ALTER TABLE ""MentorshipPrograms"" ADD COLUMN ""CommunicationMethod"" character varying(500) DEFAULT '' NOT NULL;
                    END IF;
                END $$;

                CREATE TABLE IF NOT EXISTS ""ProgramEnrollments"" (
                    ""Id"" uuid NOT NULL,
                    ""ProgramId"" uuid NOT NULL,
                    ""MenteeId"" uuid NOT NULL,
                    ""StartDate"" timestamp with time zone NOT NULL,
                    ""Status"" integer NOT NULL,
                    ""SessionsCompleted"" integer NOT NULL,
                    ""TotalSessions"" integer NOT NULL,
                    CONSTRAINT ""PK_ProgramEnrollments"" PRIMARY KEY (""Id""),
                    CONSTRAINT ""FK_ProgramEnrollments_MentorshipPrograms_ProgramId"" FOREIGN KEY (""ProgramId"") REFERENCES ""MentorshipPrograms"" (""Id"") ON DELETE CASCADE,
                    CONSTRAINT ""FK_ProgramEnrollments_Users_MenteeId"" FOREIGN KEY (""MenteeId"") REFERENCES ""Users"" (""Id"") ON DELETE CASCADE
                );

                CREATE INDEX IF NOT EXISTS ""IX_ProgramEnrollments_ProgramId"" ON ""ProgramEnrollments"" (""ProgramId"");
                CREATE INDEX IF NOT EXISTS ""IX_ProgramEnrollments_MenteeId"" ON ""ProgramEnrollments"" (""MenteeId"");

                CREATE TABLE IF NOT EXISTS ""ProgramSessions"" (
                    ""Id"" uuid NOT NULL,
                    ""EnrollmentId"" uuid NOT NULL,
                    ""ScheduledTime"" timestamp with time zone NOT NULL,
                    ""DurationMinutes"" integer NOT NULL DEFAULT 60,
                    ""Status"" integer NOT NULL DEFAULT 0,
                    ""MeetingLink"" character varying(500) NULL,
                    ""Notes"" text NULL,
                    ""CreatedAt"" timestamp with time zone NOT NULL,
                    CONSTRAINT ""PK_ProgramSessions"" PRIMARY KEY (""Id""),
                    CONSTRAINT ""FK_ProgramSessions_ProgramEnrollments_EnrollmentId"" FOREIGN KEY (""EnrollmentId"") REFERENCES ""ProgramEnrollments"" (""Id"") ON DELETE CASCADE
                );

                CREATE INDEX IF NOT EXISTS ""IX_ProgramSessions_EnrollmentId"" ON ""ProgramSessions"" (""EnrollmentId"");
            ");
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Error executing manual migration");
        }

        // Seed admin user if not exists
        if (!context.Users.Any(u => u.Role == UserRole.Admin))
        {
            var admin = new User
            {
                Id = Guid.NewGuid(),
                FullName = "System Admin",
                Email = "admin@mentorconnect.test",
                PasswordHash = passwordHasher.HashPassword("Admin@123"),
                Role = UserRole.Admin,
                Status = UserStatus.Active,
                CreatedAt = DateTime.UtcNow
            };
            
            context.Users.Add(admin);
            context.SaveChanges();
            
            logger.LogInformation("Admin user seeded successfully!");
        }
    }
    catch (Exception ex)
    {
        logger.LogError(ex, "An error occurred while migrating or seeding the database.");
        throw;
    }
}

// Configure the HTTP request pipeline
// Enable Swagger in all environments for API testing
app.UseSwagger();
app.UseSwaggerUI();

app.UseCors("AllowAll");

// Serve static files (for uploaded images)
app.UseStaticFiles(new StaticFileOptions
{
    ServeUnknownFileTypes = true,
    DefaultContentType = "application/octet-stream"
});

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();