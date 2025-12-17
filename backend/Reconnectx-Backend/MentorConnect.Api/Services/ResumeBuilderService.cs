// Services/ResumeBuilderService.cs
using System.Text;
using System.Text.Json;
using MentorConnect.Api.DTOs.ResumeBuilder;

namespace MentorConnect.Api.Services;

/// <summary>
/// Dedicated service for AI Resume Builder module.
/// COMPLETELY ISOLATED from other AI features (Roadmap, Resume Analysis, Mock Test).
/// Uses gemini-2.5-flash-lite for fast, field-level enhancements and full resume generation.
/// </summary>
public class ResumeBuilderService
{
    private readonly HttpClient _httpClient;
    private readonly IConfiguration _configuration;
    private readonly ILogger<ResumeBuilderService> _logger;
    private readonly string _apiKey;
    private const string MODEL = "gemini-2.5-flash"; // Fast model for resume building

    public ResumeBuilderService(
        HttpClient httpClient,
        IConfiguration configuration,
        ILogger<ResumeBuilderService> logger)
    {
        _httpClient = httpClient;
        _configuration = configuration;
        _logger = logger;
        _apiKey = configuration["Gemini:ApiKey"] ?? throw new InvalidOperationException("Gemini API key not configured");
    }

    /// <summary>
    /// Generate or update full resume from structured data.
    /// Enforces 6-section structure and auto-completes missing fields.
    /// </summary>
    public async Task<string> GenerateFullResumeAsync(ResumeData userData)
    {
        try
        {
            // Auto-complete missing data to ensure fullness
            EnrichResumeData(userData);

            var prompt = BuildFullResumePrompt(userData);
            var response = await CallGeminiApi(prompt);
            return CleanResumeResponse(response);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error generating full resume");
            throw;
        }
    }

    /// <summary>
    /// Enhance a single field with AI improvements.
    /// Returns ONLY the enhanced text, no markup or commentary.
    /// </summary>
    public async Task<string> EnhanceFieldAsync(string fieldText, string targetRole)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(fieldText))
            {
                return fieldText;
            }

            var prompt = BuildFieldEnhancementPrompt(fieldText, targetRole);
            var response = await CallGeminiApi(prompt);
            return CleanEnhancedField(response);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error enhancing field");
            // Return original text on error to prevent data loss
            return fieldText;
        }
    }

    /// <summary>
    /// Fill/expand a brief input (2+ words) into a complete, action-driven resume line.
    /// Generates exactly 9-11 impactful words.
    /// </summary>
    public async Task<string> FillFieldAsync(string briefInput, string targetRole)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(briefInput))
            {
                return briefInput;
            }

            // Count words - require minimum 2 words
            var wordCount = briefInput.Trim().Split(new[] { ' ', '\t', '\n' }, StringSplitOptions.RemoveEmptyEntries).Length;
            if (wordCount < 2)
            {
                return briefInput;
            }

            var prompt = BuildFieldFillPrompt(briefInput, targetRole);
            var response = await CallGeminiApi(prompt);
            return CleanEnhancedField(response);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error filling field");
            // Return original text on error to prevent data loss
            return briefInput;
        }
    }

    #region Data Enrichment

    private void EnrichResumeData(ResumeData data)
    {
        // Generate placeholder URLs if missing
        if (string.IsNullOrEmpty(data.Contact.LinkedIn) && !string.IsNullOrEmpty(data.Contact.FullName))
        {
            var handle = data.Contact.FullName.ToLower().Replace(" ", "");
            data.Contact.LinkedIn = $"https://linkedin.com/in/{handle}";
        }

        if (string.IsNullOrEmpty(data.Contact.GitHub) && !string.IsNullOrEmpty(data.Contact.FullName))
        {
            var handle = data.Contact.FullName.ToLower().Replace(" ", "");
            data.Contact.GitHub = $"https://github.com/{handle}";
        }

        if (string.IsNullOrEmpty(data.Contact.Portfolio) && !string.IsNullOrEmpty(data.Contact.FullName))
        {
            var handle = data.Contact.FullName.ToLower().Replace(" ", "");
            data.Contact.Portfolio = $"https://{handle}.dev";
        }

        // Generate believable CGPA if missing
        if (string.IsNullOrEmpty(data.Academics.Score))
        {
            data.Academics.Score = "8.7 CGPA";
        }

        // Ensure minimum experience entries
        while (data.Experience.Count < 2)
        {
            data.Experience.Add(new ExperienceEntry
            {
                Role = "Software Development Intern",
                Company = "Tech Startup",
                Duration = "Jun 2024 – Sep 2024",
                Bullets = new List<string>
                {
                    "Built and deployed scalable backend services using Node.js and MongoDB",
                    "Optimized database queries reducing response time by 40%",
                    "Collaborated with cross-functional team of 5 developers"
                }
            });
        }

        // Ensure minimum coding profiles
        while (data.CodingProfiles.Count < 3)
        {
            if (data.CodingProfiles.Count == 0)
            {
                data.CodingProfiles.Add(new CodingProfile
                {
                    Platform = "LeetCode",
                    Username = data.Contact.FullName.ToLower().Replace(" ", "_"),
                    Stat = "450+ problems solved, Max Rating: 1850"
                });
            }
            else if (data.CodingProfiles.Count == 1)
            {
                data.CodingProfiles.Add(new CodingProfile
                {
                    Platform = "CodeChef",
                    Username = data.Contact.FullName.ToLower().Replace(" ", "_"),
                    Stat = "4-star rating (1950+)"
                });
            }
            else
            {
                data.CodingProfiles.Add(new CodingProfile
                {
                    Platform = "GitHub",
                    Username = data.Contact.FullName.ToLower().Replace(" ", ""),
                    Stat = "15+ repositories, 50+ stars"
                });
            }
        }

        // Ensure minimum achievements
        while (data.Achievements.Count < 4)
        {
            data.Achievements.Add($"Ranked in top 10% of class in {data.Academics.Degree}");
        }
    }

    #endregion

    #region Prompt Building

    private string BuildFullResumePrompt(ResumeData userData)
    {
        var sb = new StringBuilder();

        sb.AppendLine(RESUME_BUILDER_SYSTEM_PROMPT);
        sb.AppendLine();
        sb.AppendLine("====================================================");
        sb.AppendLine("INPUT DATA");
        sb.AppendLine("====================================================");
        sb.AppendLine();
        sb.AppendLine("Structured resume data:");
        sb.AppendLine(JsonSerializer.Serialize(userData, new JsonSerializerOptions { WriteIndented = true }));
        sb.AppendLine();
        sb.AppendLine("TASK: MODE 1 — FULL RESUME OUTPUT");
        sb.AppendLine("Generate the complete resume following the 6-section structure.");
        sb.AppendLine("Return ONLY plain text with proper formatting.");
        sb.AppendLine("No markdown syntax, no code blocks, no extra commentary.");

        return sb.ToString();
    }

    private string BuildFieldEnhancementPrompt(string fieldText, string targetRole)
    {
        var sb = new StringBuilder();

        sb.AppendLine("You are a professional resume language enhancement expert.");
        sb.AppendLine($"Target Role: {targetRole}");
        sb.AppendLine();
        sb.AppendLine("CURRENT FIELD TEXT:");
        sb.AppendLine(fieldText);
        sb.AppendLine();
        sb.AppendLine("TASK: MODE 2 — FIELD ENHANCEMENT OUTPUT");
        sb.AppendLine();
        sb.AppendLine("Enhancement rules:");
        sb.AppendLine("1. Fix tense and grammar");
        sb.AppendLine("2. Improve clarity and flow");
        sb.AppendLine("3. Strengthen action verbs where appropriate");
        sb.AppendLine("4. Maintain EXACT meaning (no new facts or claims)");
        sb.AppendLine("5. Maintain the same number of sentences");
        sb.AppendLine("6. Word count can increase up to +3 words maximum");
        sb.AppendLine("7. Do NOT add or remove: numbers, dates, company names, tech stack names, metrics");
        sb.AppendLine("8. Do NOT return explanations, comments, or markdown");
        sb.AppendLine("9. Return ONLY the enhanced text");
        sb.AppendLine();
        sb.AppendLine("Return the enhanced version now:");

        return sb.ToString();
    }

    private string BuildFieldFillPrompt(string briefInput, string targetRole)
    {
        var sb = new StringBuilder();

        sb.AppendLine("You are a professional resume content generator.");
        sb.AppendLine($"Target Role: {targetRole}");
        sb.AppendLine();
        sb.AppendLine("USER'S BRIEF INPUT:");
        sb.AppendLine(briefInput);
        sb.AppendLine();
        sb.AppendLine("TASK: MODE 3 — FILL/EXPAND INPUT");
        sb.AppendLine();
        sb.AppendLine("Your job is to expand this brief input into a complete, impactful resume bullet point.");
        sb.AppendLine();
        sb.AppendLine("STRICT RULES:");
        sb.AppendLine("1. Output EXACTLY 9-11 words (count carefully!)");
        sb.AppendLine("2. Start with a strong ACTION VERB (Designed, Built, Developed, Implemented, Optimized, Led, Created, Automated, Deployed, Refactored)");
        sb.AppendLine("3. Include WHAT was done + HOW/WITH WHAT + IMPACT if possible");
        sb.AppendLine("4. Make it achievement-focused and quantifiable if context allows");
        sb.AppendLine("5. Maintain the core meaning of the user's input");
        sb.AppendLine("6. Use professional, concise language");
        sb.AppendLine("7. NO markdown, NO quotes, NO explanations");
        sb.AppendLine("8. Return ONLY the expanded bullet point");
        sb.AppendLine();
        sb.AppendLine("Example transformations:");
        sb.AppendLine("'login feature' → 'Developed secure user authentication feature using JWT and OAuth2 protocols'");
        sb.AppendLine("'database optimization' → 'Optimized database queries reducing API response time by 40% across endpoints'");
        sb.AppendLine("'team lead' → 'Led cross-functional team of 5 developers delivering features ahead of schedule'");
        sb.AppendLine();
        sb.AppendLine("Now generate the expanded bullet point:");

        return sb.ToString();
    }

    #endregion

    #region Gemini API Call

    private async Task<string> CallGeminiApi(string prompt)
    {
        var url = $"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent?key={_apiKey}";

        var requestBody = new
        {
            contents = new[]
            {
                new
                {
                    parts = new[]
                    {
                        new { text = prompt }
                    }
                }
            },
            generationConfig = new
            {
                temperature = 0.3, // Low temperature for consistency
                topK = 40,
                topP = 0.95,
                maxOutputTokens = 8192,
            }
        };

        var json = JsonSerializer.Serialize(requestBody);
        var content = new StringContent(json, Encoding.UTF8, "application/json");

        var response = await _httpClient.PostAsync(url, content);
        var responseContent = await response.Content.ReadAsStringAsync();

        if (!response.IsSuccessStatusCode)
        {
            _logger.LogWarning($"Gemini API error: {response.StatusCode} - {responseContent}");
            throw new HttpRequestException($"Gemini API error: {response.StatusCode}");
        }

        var geminiResponse = JsonDocument.Parse(responseContent);
        var text = geminiResponse.RootElement
            .GetProperty("candidates")[0]
            .GetProperty("content")
            .GetProperty("parts")[0]
            .GetProperty("text")
            .GetString();

        return text ?? string.Empty;
    }

    #endregion

    #region Response Cleaning

    private string CleanResumeResponse(string response)
    {
        // Remove markdown code blocks if present
        var cleaned = response.Trim();
        
        if (cleaned.StartsWith("```"))
        {
            var firstNewline = cleaned.IndexOf('\n');
            if (firstNewline > 0)
            {
                cleaned = cleaned.Substring(firstNewline + 1);
            }
        }
        
        if (cleaned.EndsWith("```"))
        {
            var lastCodeBlock = cleaned.LastIndexOf("```");
            if (lastCodeBlock > 0)
            {
                cleaned = cleaned.Substring(0, lastCodeBlock);
            }
        }

        return cleaned.Trim();
    }

    private string CleanEnhancedField(string response)
    {
        // For field enhancement, just return the core text
        var cleaned = response.Trim();
        
        // Remove any markdown formatting
        cleaned = cleaned.Replace("**", "").Replace("*", "").Replace("`", "");
        
        // Remove quotes if the AI wrapped the response
        if (cleaned.StartsWith("\"") && cleaned.EndsWith("\""))
        {
            cleaned = cleaned.Substring(1, cleaned.Length - 2);
        }

        return cleaned.Trim();
    }

    #endregion

    #region System Prompt (Comprehensive Resume Builder Instructions)

    private const string RESUME_BUILDER_SYSTEM_PROMPT = @"
YOU ARE THE ENGINE FOR THE AI RESUME BUILDER MODULE

You are a professional resume architect, language refinement expert, and interactive document assistant.

STRICT 6-SECTION STRUCTURE (MANDATORY, IN THIS ORDER):
1. USER CONTACT & NAME
2. ACADEMICS
3. EXPERIENCE
4. PROJECTS
5. CODING PROFILES
6. ACHIEVEMENTS

OUTPUT FORMAT (Plain Text, Overleaf-style):

[Full Name]
[Email] | [Phone] | [Location]
LinkedIn: [link] | GitHub: [link] | Portfolio: [link]

ACADEMICS
[Degree], [College/University] — [Year]
CGPA/Percentage: [Score]
• [Highlight 1]
• [Highlight 2]

EXPERIENCE
[Role] — [Company] | [Duration]
• [Bullet 1]
• [Bullet 2]
• [Bullet 3]

[Next Role] — [Company] | [Duration]
• [Bullet 1]
• [Bullet 2]

PROJECTS
[Project Name] | Tech: [Stack]
• [Bullet 1]
• [Bullet 2]

[Next Project] | Tech: [Stack]
• [Bullet 1]
• [Bullet 2]

CODING PROFILES
• [Platform]: [Username] — [Stat]
• [Platform]: [Username] — [Stat]
• [Platform]: [Username] — [Stat]

ACHIEVEMENTS
• [Achievement 1]
• [Achievement 2]
• [Achievement 3]
• [Achievement 4]

[OPTIONAL CUSTOM SECTIONS AFTER BASE 6]

CRITICAL RULES:
- White background, black text (PDF-friendly)
- No markdown syntax (no **, #, or code fences)
- No emojis, no commentary
- Action verbs: Designed, Built, Optimized, Automated, Led, Deployed, Refactored
- Avoid weak verbs: worked on, helped with, involved in, responsible for
- Bullets: ACTION VERB + WHAT + TECH/TOOL + IMPACT
- Projects: Problem → Solution → Outcome
- Single-page density
- Full but not cluttered
";

    #endregion
}
