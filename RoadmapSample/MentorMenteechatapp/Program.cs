using Google.GenAI;

var builder = WebApplication.CreateBuilder(args);

// Load API key from environment variable or appsettings.json
string apiKey =
    Environment.GetEnvironmentVariable("GENAI_API_KEY")
    ?? builder.Configuration.GetValue<string>("GenAI:ApiKey")
    ?? string.Empty;

if (string.IsNullOrWhiteSpace(apiKey))
{
    Console.WriteLine("⚠ WARNING: GenAI API Key not found. Set GENAI_API_KEY or appsettings.json (GenAI:ApiKey).");
}

// Register controllers
builder.Services.AddControllers();

// Enable CORS for frontend (React @ 5173)
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins("http://localhost:5173")
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});

// Register Google GenAI client
builder.Services.AddSingleton(new Client(apiKey: apiKey));

var app = builder.Build();

app.UseCors("AllowFrontend");

app.MapControllers();

app.Run();
