#!/bin/bash

# Navigate to project directory
cd /home/roshan/Desktop/UPS-main/backend/Reconnectx-Backend/MentorConnect.Api

# Backup original file
cp Program.cs Program.cs.backup

# Create temp file with new code
cat > Program_new.cs << 'EOF'
using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using MentorConnect.Api.Data;
using MentorConnect.Api.Models;
using MentorConnect.Api.Services;

var builder = WebApplication.CreateBuilder(args);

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

EOF

# Get the rest of the original file (from line 23 onwards)
tail -n +23 Program.cs >> Program_new.cs

# Replace original with new
mv Program_new.cs Program.cs

echo "✅ Program.cs updated successfully!"
echo "Building deployment package..."

# Clean and build
rm -rf ./publish
dotnet publish -c Release -o ./publish

# Create ZIP
cd publish
zip -r ../backend-aws.zip .
cd ..

echo ""
echo "🎉 Deployment package created!"
echo "📦 Location: /home/roshan/Desktop/UPS-main/backend/Reconnectx-Backend/MentorConnect.Api/backend-aws.zip"
echo ""
echo "Next steps:"
echo "1. Go to Elastic Beanstalk console"
echo "2. Select mentorconnect-api environment"  
echo "3. Click 'Upload and deploy'"
echo "4. Choose backend-aws.zip"
echo "5. Click Deploy!"
