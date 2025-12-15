// Services/GeminiAiService.cs
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using System.Text.Json.Serialization;
using MentorConnect.Api.DTOs;
using MentorConnect.Api.Models;

namespace MentorConnect.Api.Services;

public class GeminiAiService
{
    private readonly HttpClient _httpClient;
    private readonly IConfiguration _configuration;
    private readonly ILogger<GeminiAiService> _logger;
    private readonly string _apiKey;
    private readonly string _model;

    public GeminiAiService(HttpClient httpClient, IConfiguration configuration, ILogger<GeminiAiService> logger)
    {
        _httpClient = httpClient;
        _configuration = configuration;
        _logger = logger;
        _apiKey = configuration["Gemini:ApiKey"] ?? throw new InvalidOperationException("Gemini API key not configured");
        _model = configuration["Gemini:Model"] ?? "gemini-1.5-flash";
    }

    public async Task<List<GeminiRecommendationResponse>> GetRecommendedMentors(
        MenteeProfile menteeProfile,
        List<MentorWithUserDto> mentors,
        List<Feedback> feedbackHistory,
        List<SearchHistory> searchHistory,
        int topN = 5)
    {
        try
        {
            // Build the prompt
            var prompt = BuildMatchingPrompt(menteeProfile, mentors, feedbackHistory, searchHistory, topN);

            // Call Gemini API
            var response = await CallGeminiApi(prompt);

            // Parse response
            var recommendations = ParseGeminiResponse(response);

            // Validate: if empty or no valid mentor IDs, use fallback
            if (recommendations == null || !recommendations.Any())
            {
                _logger.LogWarning("AI returned empty recommendations, using fallback");
                return GetFallbackRecommendations(menteeProfile, mentors, topN);
            }

            // Validate and clamp match scores to 0-100
            foreach (var rec in recommendations)
            {
                rec.MatchScore = Math.Clamp(rec.MatchScore, 0, 100);
            }

            return recommendations.Take(topN).ToList();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting mentor recommendations from Gemini");
            // Fallback to basic matching
            return GetFallbackRecommendations(menteeProfile, mentors, topN);
        }
    }

    private string BuildMatchingPrompt(
        MenteeProfile menteeProfile, 
        List<MentorWithUserDto> mentors, 
        List<Feedback> feedbackHistory,
        List<SearchHistory> searchHistory,
        int topN)
    {
        var sb = new StringBuilder();

        sb.AppendLine("You are an expert career mentor matchmaker with deep understanding of professional development and mentorship.");
        sb.AppendLine();
        sb.AppendLine("MENTEE SEEKING GUIDANCE:");
        sb.AppendLine($"- Current Role: {menteeProfile.CurrentRole}");
        sb.AppendLine($"- Target Role: {menteeProfile.TargetRole}");
        sb.AppendLine($"- Target Company: {menteeProfile.TargetCompany}");
        sb.AppendLine($"- Goals: {menteeProfile.Goals}");
        sb.AppendLine();

        // Add Search History Analysis
        if (searchHistory != null && searchHistory.Any())
        {
            sb.AppendLine("RECENT SEARCH HISTORY (Analyze for immediate interests/needs):");
            foreach (var search in searchHistory.OrderByDescending(s => s.CreatedAt).Take(10))
            {
                sb.AppendLine($"- \"{search.SearchQuery}\"");
            }
            sb.AppendLine();
        }

        // Add Feedback History Analysis
        if (feedbackHistory != null && feedbackHistory.Any())
        {
            sb.AppendLine("PAST FEEDBACK GIVEN (Analyze for preferences/dislikes):");
            foreach (var fb in feedbackHistory.OrderByDescending(f => f.CreatedAt).Take(10))
            {
                sb.AppendLine($"- Rating: {fb.Rating}/5, Comment: \"{fb.Comment}\"");
            }
            sb.AppendLine();
        }

        sb.AppendLine("AVAILABLE MENTORS (JSON):");
        var mentorsJson = JsonSerializer.Serialize(mentors.Select(m => new 
        {
            id = m.MentorId,
            name = m.MentorName,
            headline = m.Headline,
            expertise = m.Expertise,
            company = m.Company,
            experience = m.YearsExperience,
            bio = m.Bio
        }));
        sb.AppendLine(mentorsJson);
        sb.AppendLine();

        sb.AppendLine("TASK:");
        sb.AppendLine($"Analyze the mentee's goals, search history, and past feedback to recommend the top {topN} most suitable mentors.");
        sb.AppendLine();
        sb.AppendLine("For each recommendation, consider:");
        sb.AppendLine("- Expertise alignment with mentee's goals");
        sb.AppendLine("- Company and industry relevance");
        sb.AppendLine("- Career path similarity and experience level");
        sb.AppendLine("- Specific skills or knowledge areas mentioned in goals");
        sb.AppendLine("- SENTIMENT ANALYSIS: If past feedback indicates a preference for certain teaching styles or topics, prioritize matching mentors.");
        sb.AppendLine("- SEARCH INTENT: If recent searches indicate a specific immediate need (e.g., 'interview prep', 'system design'), prioritize mentors with that expertise.");
        sb.AppendLine();
        sb.AppendLine("CRITICAL RULE FOR REASON FIELD: In the 'reason' field, NEVER use mentor names. Always use 'This mentor', 'Their expertise', 'Their experience', etc. instead of any person's name.");
        sb.AppendLine();
        sb.AppendLine("IMPORTANT: You must return ONLY a valid JSON array with NO markdown formatting, NO code blocks, NO backticks.");
        sb.AppendLine("Return exactly in this format:");
        sb.AppendLine("[");
        sb.AppendLine("  {");
        sb.AppendLine("    \"mentorId\": \"guid-here\",");
        sb.AppendLine("    \"mentorName\": \"Name of the mentor (for verification)\",");
        sb.AppendLine("    \"matchScore\": 95,");
        sb.AppendLine("    \"reason\": \"Brief explanation why THIS MENTOR matches (DO NOT use mentor names - use 'This mentor' or 'Their' instead).\"");
        sb.AppendLine("  }");
        sb.AppendLine("]");
        sb.AppendLine();
        sb.AppendLine($"Return top {topN} mentors only, ordered by match score (highest first).");
        sb.AppendLine("Match scores should be 0-100, where 100 is perfect match.");

        return sb.ToString();
    }

    private async Task<string> CallGeminiApi(string prompt)
    {
        // All gemini-2.5-flash models for consistency
        var modelsToTry = new[] { _model, "gemini-2.5-flash-lite", "gemini-2.0-flash-lite" };
        var maxRetries = 3;
        var baseDelay = 2000; // 2 seconds

        foreach (var model in modelsToTry)
        {
            for (int attempt = 0; attempt < maxRetries; attempt++)
            {
                try
                {
                    var url = $"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={_apiKey}";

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
                            temperature = 0.4,  // Lower temperature for more consistent output
                            topK = 40,
                            topP = 0.95,
                            maxOutputTokens = 8192,
                        }
                    };

                    var json = JsonSerializer.Serialize(requestBody);
                    var content = new StringContent(json, Encoding.UTF8, "application/json");

                    _logger.LogInformation($"Calling Gemini API with model {model}, attempt {attempt + 1}/{maxRetries}");

                    var response = await _httpClient.PostAsync(url, content);
                    var responseContent = await response.Content.ReadAsStringAsync();

                    if (!response.IsSuccessStatusCode)
                    {
                        _logger.LogWarning($"Gemini API error: {response.StatusCode} - {responseContent}");
                        
                        // If it's a 503 (overloaded) or 429 (rate limit), retry with exponential backoff
                        if (response.StatusCode == System.Net.HttpStatusCode.ServiceUnavailable || 
                            response.StatusCode == (System.Net.HttpStatusCode)429)
                        {
                            if (attempt < maxRetries - 1)
                            {
                                var delay = baseDelay * (int)Math.Pow(2, attempt); // Exponential backoff
                                _logger.LogInformation($"Model {model} is overloaded, retrying in {delay}ms...");
                                await Task.Delay(delay);
                                continue; // Retry with same model
                            }
                            else
                            {
                                _logger.LogWarning($"Model {model} failed after {maxRetries} attempts, trying next model");
                                break; // Try next model
                            }
                        }
                        
                        // For other errors (404, etc.), try next model immediately
                        _logger.LogWarning($"Model {model} returned {response.StatusCode}, trying next model");
                        break;
                    }

                    _logger.LogInformation($"Successfully received response from Gemini API using model {model}");

                    // Parse the Gemini response structure
                    var geminiResponse = JsonDocument.Parse(responseContent);
                    var text = geminiResponse.RootElement
                        .GetProperty("candidates")[0]
                        .GetProperty("content")
                        .GetProperty("parts")[0]
                        .GetProperty("text")
                        .GetString();

                    return text ?? "[]";
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, $"Exception calling Gemini API with model {model}, attempt {attempt + 1}");
                    if (attempt == maxRetries - 1)
                    {
                        break; // Try next model
                    }
                    await Task.Delay(baseDelay * (int)Math.Pow(2, attempt));
                }
            }
        }

        // If all models and retries failed, throw
        _logger.LogError("All Gemini models failed after retries");
        throw new HttpRequestException("Gemini API unavailable - all models and retries exhausted");
    }

    private List<GeminiRecommendationResponse> ParseGeminiResponse(string response)
    {
        try
        {
            // Clean up response - remove markdown code blocks if present
            var cleaned = response.Trim();
            if (cleaned.StartsWith("```json"))
            {
                cleaned = cleaned.Substring(7);
            }
            if (cleaned.StartsWith("```"))
            {
                cleaned = cleaned.Substring(3);
            }
            if (cleaned.EndsWith("```"))
            {
                cleaned = cleaned.Substring(0, cleaned.Length - 3);
            }
            cleaned = cleaned.Trim();

            var options = new JsonSerializerOptions
            {
                PropertyNameCaseInsensitive = true,
                PropertyNamingPolicy = JsonNamingPolicy.CamelCase
            };

            var recommendations = JsonSerializer.Deserialize<List<GeminiRecommendationResponse>>(cleaned, options);
            return recommendations ?? new List<GeminiRecommendationResponse>();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, $"Error parsing Gemini response: {response}");
            return new List<GeminiRecommendationResponse>();
        }
    }

    private List<GeminiRecommendationResponse> GetFallbackRecommendations(
        MenteeProfile menteeProfile,
        List<MentorWithUserDto> mentors,
        int topN)
    {
        _logger.LogWarning("Using fallback recommendation logic");

        // Simple keyword-based matching as fallback
        var goalKeywords = ExtractKeywords(menteeProfile.Goals);
        var targetKeywords = ExtractKeywords(menteeProfile.TargetRole + " " + menteeProfile.TargetCompany);

        var scored = mentors.Select(m =>
        {
            var expertiseKeywords = ExtractKeywords(m.Expertise);
            var headlineKeywords = ExtractKeywords(m.Headline);
            var companyMatch = !string.IsNullOrEmpty(menteeProfile.TargetCompany) && 
                               m.Company.Equals(menteeProfile.TargetCompany, StringComparison.OrdinalIgnoreCase);
            var companyScore = companyMatch ? 20 : 0;

            var goalMatches = goalKeywords.Intersect(expertiseKeywords, StringComparer.OrdinalIgnoreCase).ToList();
            var targetMatches = targetKeywords.Intersect(expertiseKeywords, StringComparer.OrdinalIgnoreCase).ToList();

            var score = goalMatches.Count * 10
                      + goalKeywords.Intersect(headlineKeywords, StringComparer.OrdinalIgnoreCase).Count() * 8
                      + targetMatches.Count * 5
                      + companyScore;

            // Build a specific reason based on what matched
            string reason;
            var matchedSkills = goalMatches.Union(targetMatches).Take(3).ToList();
            
            if (companyMatch && matchedSkills.Any())
            {
                reason = $"This mentor has experience at your target company and expertise in {string.Join(", ", matchedSkills)}.";
            }
            else if (companyMatch)
            {
                reason = "This mentor has direct experience at your target company, providing valuable insider perspective.";
            }
            else if (matchedSkills.Count >= 2)
            {
                reason = $"Their expertise in {string.Join(", ", matchedSkills)} directly aligns with your career goals.";
            }
            else if (matchedSkills.Any())
            {
                reason = $"This mentor's background in {matchedSkills.First()} can help you advance toward your goals.";
            }
            else if (m.YearsExperience >= 5)
            {
                reason = $"This mentor brings {m.YearsExperience}+ years of industry experience to help guide your career path.";
            }
            else
            {
                reason = "This mentor's expertise and background can provide valuable guidance for your career journey.";
            }

            return new GeminiRecommendationResponse
            {
                MentorId = m.MentorId.ToString(),
                MentorName = m.MentorName,
                MatchScore = Math.Clamp(score * 2, 0, 100),
                Reason = reason
            };
        })
        .OrderByDescending(x => x.MatchScore)
        .Take(topN)
        .ToList();

        // Ensure we always return something, even if scores are 0
        if (!scored.Any() && mentors.Any())
        {
            return mentors.Take(topN).Select(m => new GeminiRecommendationResponse
            {
                MentorId = m.MentorId.ToString(),
                MentorName = m.MentorName,
                MatchScore = 50,
                Reason = "This mentor's professional experience can provide valuable guidance for your career development."
            }).ToList();
        }

        return scored;
    }

    private List<string> ExtractKeywords(string text)
    {
        if (string.IsNullOrWhiteSpace(text))
            return new List<string>();

        return text.Split(new[] { ' ', ',', '.', ';', '\n', '\r' }, StringSplitOptions.RemoveEmptyEntries)
                   .Where(w => w.Length > 3)
                   .Select(w => w.ToLower().Trim())
                   .Distinct()
                   .ToList();
    }



    // AI Mentor - Resume Analysis
    public async Task<ResumeAnalysisResponse> AnalyzeResumeAsync(string resumeText, string targetRole)
    {
        try
        {
            var prompt = BuildResumeAnalysisPrompt(resumeText, targetRole);
            var response = await CallGeminiApi(prompt);
            return ParseResumeAnalysisResponse(response);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error analyzing resume");
            throw;
        }
    }



    // AI Mentor - Code Execution Simulation
    public async Task<ExecuteCodeResponse> ExecuteCodeAsync(ExecuteCodeRequest request)
    {
        try
        {
            var prompt = BuildCodeExecutionPrompt(request);
            var response = await CallGeminiApi(prompt);
            return ParseCodeExecutionResponse(response);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error executing code");
            return new ExecuteCodeResponse 
            { 
                Success = false, 
                Error = "Failed to execute code. Please try again." 
            };
        }
    }

    private string BuildCodeExecutionPrompt(ExecuteCodeRequest request)
    {
        var sb = new StringBuilder();
        sb.AppendLine("You are a code execution engine and compiler.");
        sb.AppendLine($"Language: {request.Language}");
        sb.AppendLine($"Problem: {request.ProblemDescription}");
        sb.AppendLine();
        sb.AppendLine("CODE TO EXECUTE:");
        sb.AppendLine(request.Code);
        sb.AppendLine();
        sb.AppendLine("TEST CASES:");
        foreach (var testCase in request.TestCases)
        {
            sb.AppendLine($"Input: {testCase.Input}");
            sb.AppendLine($"Expected Output: {testCase.Output}");
            sb.AppendLine("---");
        }
        sb.AppendLine();
        sb.AppendLine("TASK:");
        sb.AppendLine("1. Analyze the code for syntax errors and logic.");
        sb.AppendLine("2. Simulate the execution of the code against EACH test case.");
        sb.AppendLine("3. Determine if the code passes all test cases.");
        sb.AppendLine("4. Provide the actual output for each test case.");
        sb.AppendLine();
        sb.AppendLine("IMPORTANT: Return ONLY valid JSON with NO markdown.");
        sb.AppendLine("Format:");
        sb.AppendLine("{");
        sb.AppendLine("  \"success\": true/false,");
        sb.AppendLine("  \"output\": \"Overall execution log or compilation error message\",");
        sb.AppendLine("  \"testCaseResults\": [");
        sb.AppendLine("    { \"input\": \"...\", \"expectedOutput\": \"...\", \"actualOutput\": \"...\", \"passed\": true/false }");
        sb.AppendLine("  ],");
        sb.AppendLine("  \"error\": \"Error message if compilation fails, else empty\"");
        sb.AppendLine("}");

        return sb.ToString();
    }

    private ExecuteCodeResponse ParseCodeExecutionResponse(string response)
    {
        try
        {
            var cleaned = CleanJsonResponse(response);
            var options = new JsonSerializerOptions { PropertyNameCaseInsensitive = true };
            return JsonSerializer.Deserialize<ExecuteCodeResponse>(cleaned, options) ?? new ExecuteCodeResponse { Success = false, Error = "Failed to parse execution result." };
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, $"Error parsing code execution response: {response}");
            return new ExecuteCodeResponse { Success = false, Error = "Error parsing execution result." };
        }
    }

    private string BuildResumeAnalysisPrompt(string resumeText, string targetRole)
    {
        var sb = new StringBuilder();
        
        sb.AppendLine("You are an expert technical recruiter and career coach.");
        sb.AppendLine($"TASK: Analyze the provided resume for the role of '{targetRole}'.");
        sb.AppendLine();
        sb.AppendLine("RESUME CONTENT (Delimited by ===):");
        sb.AppendLine("===");
        sb.AppendLine(resumeText);
        sb.AppendLine("===");
        sb.AppendLine();
        sb.AppendLine("ANALYSIS CRITERIA:");
        sb.AppendLine("1. Relevance to the target role");
        sb.AppendLine("2. Clarity and formatting (inferred from text structure)");
        sb.AppendLine("3. Impact and achievements (quantifiable results)");
        sb.AppendLine("4. Skills match");
        sb.AppendLine();
        sb.AppendLine("IMPORTANT: Return ONLY valid JSON with NO markdown, NO backticks. Do not include any other text.");
        sb.AppendLine("Format:");
        sb.AppendLine("{");
        sb.AppendLine("  \"score\": 85,");
        sb.AppendLine("  \"summary\": \"Professional summary of the candidate's fit...\",");
        sb.AppendLine("  \"strengths\": [\"Strong React experience\", \"Good use of action verbs\"],");
        sb.AppendLine("  \"weaknesses\": [\"Lack of cloud experience\", \"Typos found\"],");
        sb.AppendLine("  \"improvementSuggestions\": [\"Add a skills section\", \"Quantify impact in project descriptions\"]");
        sb.AppendLine("}");
        sb.AppendLine();
        sb.AppendLine("Score should be 0-100. Be critical but constructive. If the resume is empty or unreadable, return a score of 0.");

        return sb.ToString();
    }

    private ResumeAnalysisResponse ParseResumeAnalysisResponse(string response)
    {
        try
        {
            var cleaned = CleanJsonResponse(response);
            var options = new JsonSerializerOptions { PropertyNameCaseInsensitive = true };
            var analysis = JsonSerializer.Deserialize<ResumeAnalysisResponse>(cleaned, options);
            
            if (analysis == null)
            {
                _logger.LogWarning("Deserialized resume analysis is null");
                return new ResumeAnalysisResponse { Score = 0, Summary = "Analysis returned null" };
            }

            return analysis;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, $"Error parsing resume analysis: {response}");
            throw;
        }
    }
    // AI Mentor - Smart Hint System
    public async Task<GetHintResponse> GetSmartHintAsync(GetHintRequest request)
    {
        try
        {
            var prompt = BuildHintPrompt(request);
            var response = await CallGeminiApi(prompt);
            return ParseHintResponse(response);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error generating hint");
            return new GetHintResponse { Hint = "Could not generate a hint at this time." };
        }
    }

    private string BuildHintPrompt(GetHintRequest request)
    {
        var sb = new StringBuilder();
        sb.AppendLine("You are a helpful coding mentor.");
        sb.AppendLine($"Problem: {request.ProblemDescription}");
        sb.AppendLine($"Language: {request.Language}");
        sb.AppendLine();
        sb.AppendLine("STUDENT'S CURRENT CODE:");
        sb.AppendLine(request.CurrentCode);
        sb.AppendLine();
        sb.AppendLine("TASK: Provide a small, progressive hint to help the student move forward.");
        sb.AppendLine("CRITICAL: DO NOT reveal the full solution or write code.");
        sb.AppendLine("Focus on logic, edge cases, or syntax errors if present.");
        sb.AppendLine("Keep the hint short (1-2 sentences).");
        sb.AppendLine();
        sb.AppendLine("Return ONLY JSON:");
        sb.AppendLine("{ \"hint\": \"Your hint here...\" }");
        return sb.ToString();
    }

    private GetHintResponse ParseHintResponse(string response)
    {
        try
        {
            var cleaned = CleanJsonResponse(response);
            var options = new JsonSerializerOptions { PropertyNameCaseInsensitive = true };
            return JsonSerializer.Deserialize<GetHintResponse>(cleaned, options) ?? new GetHintResponse { Hint = "Try breaking the problem into smaller steps." };
        }
        catch
        {
            return new GetHintResponse { Hint = "Check your logic and try again." };
        }
    }

    // AI Mentor - Code Performance Analysis
    public async Task<CodeAnalysisResponse> AnalyzeCodePerformanceAsync(CodeAnalysisRequest request)
    {
        try
        {
            var prompt = BuildAnalysisPrompt(request);
            var response = await CallGeminiApi(prompt);
            return ParseAnalysisResponse(response);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error analyzing code performance");
            return new CodeAnalysisResponse 
            { 
                TimeComplexity = "Unknown", 
                SpaceComplexity = "Unknown", 
                Improvements = new List<string> { "Analysis failed." },
                CodeQualityScore = 0
            };
        }
    }

    private string BuildAnalysisPrompt(CodeAnalysisRequest request)
    {
        var sb = new StringBuilder();
        sb.AppendLine("You are a senior software engineer conducting a code review.");
        sb.AppendLine($"Problem: {request.ProblemDescription}");
        sb.AppendLine($"Language: {request.Language}");
        sb.AppendLine();
        sb.AppendLine("CODE TO ANALYZE:");
        sb.AppendLine(request.Code);
        sb.AppendLine();
        sb.AppendLine("TASK: Analyze the code for performance and quality.");
        sb.AppendLine("1. Determine Time Complexity (Big O).");
        sb.AppendLine("2. Determine Space Complexity (Big O).");
        sb.AppendLine("3. Suggest 2-3 specific improvements (refactoring, optimization, style).");
        sb.AppendLine("4. Rate code quality (0-100).");
        sb.AppendLine();
        sb.AppendLine("Return ONLY JSON:");
        sb.AppendLine("{");
        sb.AppendLine("  \"timeComplexity\": \"O(n)\",");
        sb.AppendLine("  \"spaceComplexity\": \"O(1)\",");
        sb.AppendLine("  \"improvements\": [\"Use a hash map instead of nested loops\", \"Rename variable x to something descriptive\"],");
        sb.AppendLine("  \"codeQualityScore\": 85");
        sb.AppendLine("}");
        return sb.ToString();
    }

    private CodeAnalysisResponse ParseAnalysisResponse(string response)
    {
        try
        {
            var cleaned = CleanJsonResponse(response);
            var options = new JsonSerializerOptions { PropertyNameCaseInsensitive = true };
            return JsonSerializer.Deserialize<CodeAnalysisResponse>(cleaned, options) ?? new CodeAnalysisResponse();
        }
        catch
        {
            return new CodeAnalysisResponse { TimeComplexity = "N/A", SpaceComplexity = "N/A", Improvements = new List<string> { "Could not parse analysis." } };
        }
    }


    // AI Career Roadmap
    public async Task<CareerRoadmapResponse> GenerateCareerRoadmapAsync(GenerateRoadmapRequest request)
    {
        try
        {
            var prompt = BuildRoadmapPrompt(request);
            var response = await CallGeminiApi(prompt);
            return ParseRoadmapResponse(response);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error generating career roadmap");
            throw;
        }
    }

    private string BuildRoadmapPrompt(GenerateRoadmapRequest request)
    {
        var sb = new StringBuilder();
        sb.AppendLine("You are an elite, world-class career mentor and technical architect for the Indian tech industry.");
        sb.AppendLine($"Create a highly detailed, week-by-week career roadmap for a {request.CurrentRole} aiming to become a {request.TargetRole} at {request.TargetCompany}.");
        sb.AppendLine("Your goal is to provide the absolute best, most actionable, and comprehensive guide possible.");
        sb.AppendLine();
        sb.AppendLine("PROFILE:");
        sb.AppendLine($"- Current Role: {request.CurrentRole}");
        sb.AppendLine($"- Current Skills: {string.Join(", ", request.Skills)}");
        sb.AppendLine($"- Experience Level: {request.CurrentSkillLevel}");
        sb.AppendLine($"- Target Role: {request.TargetRole}");
        sb.AppendLine($"- Target Company: {request.TargetCompany}");
        sb.AppendLine($"- Timeframe: {request.TimeframeMonths} months");
        sb.AppendLine($"- Weekly Availability: {request.HoursPerWeek} hours");
        
        // Handle optional/missing fields by asking Gemini to infer them
        if (!string.IsNullOrWhiteSpace(request.TargetSalary))
        {
            sb.AppendLine($"- Target Salary: {request.TargetSalary}");
        }
        else
        {
            sb.AppendLine("- Target Salary: Infer a realistic market-standard salary range (in INR) for this role and company in India.");
        }

        if (!string.IsNullOrWhiteSpace(request.IndustrySector))
        {
            sb.AppendLine($"- Industry: {request.IndustrySector}");
        }
        else
        {
             sb.AppendLine("- Industry: Infer the industry sector based on the target company and role.");
        }
        
        if (!string.IsNullOrWhiteSpace(request.PreferredLearningStyle))
        {
            sb.AppendLine($"- Learning Style: {request.PreferredLearningStyle}");
        }
        else
        {
            sb.AppendLine("- Learning Style: Mixed (Video, Documentation, and Hands-on Projects).");
        }

        if (!string.IsNullOrWhiteSpace(request.CareerGoal))
        {
             sb.AppendLine($"- Specific Goal: {request.CareerGoal}");
        }

        sb.AppendLine();
        sb.AppendLine("CONTEXT & REQUIREMENTS:");
        sb.AppendLine("1. **Indian Market Focus**: Prioritize resources like NPTEL, Scaler, GeeksforGeeks, and Indian tech influencers.");
        sb.AppendLine("2. **Salary Strategy**: Provide specific salary negotiation advice for the Indian market (in INR).");
        sb.AppendLine("3. **Interview Prep**: Include specific interview topics asked by {request.TargetCompany} in India.");
        sb.AppendLine("4. **Structure**: Organize the plan hierarchically: Month -> Week -> Day. Provide specific daily tasks.");
        sb.AppendLine("5. **Context**: For each week, explain 'Why this matters' in simple terms (JSON field: 'context').");
        sb.AppendLine("6. **Activity Types**: For each daily task, specify the type: 'Learn', 'Practice', or 'Build' (JSON field: 'activityType').");
        sb.AppendLine();
        sb.AppendLine("RESPONSE FORMAT (JSON ONLY):");
        sb.AppendLine("Return STRICT JSON ONLY. Do NOT include ```json``` or backticks.");
        sb.AppendLine("{");
        sb.AppendLine("  \"overview\": \"string\",");
        sb.AppendLine("  \"goalBreakdown\": [");
        sb.AppendLine("    {");
        sb.AppendLine("      \"timeframe\": \"string\",");
        sb.AppendLine("      \"focus\": \"string\",");
        sb.AppendLine("      \"activities\": \"string\",");
        sb.AppendLine("      \"resources\": [\"string\"]");
        sb.AppendLine("    }");
        sb.AppendLine("  ],");
        sb.AppendLine("  \"weeklySchedule\": [");
        sb.AppendLine("    {");
        sb.AppendLine("      \"week\": \"string\",");
        sb.AppendLine("      \"focus\": \"string\",");
        sb.AppendLine("      \"context\": \"string\","); // Added context
        sb.AppendLine("      \"tasks\": \"string\",");
        sb.AppendLine("      \"dailyBreakdown\": [");
        sb.AppendLine("        {");
        sb.AppendLine("          \"day\": \"string\",");
        sb.AppendLine("          \"activity\": \"string\",");
        sb.AppendLine("          \"activityType\": \"string\","); // Added activityType
        sb.AppendLine("          \"resources\": [\"string\"]");
        sb.AppendLine("        }");
        sb.AppendLine("      ],");
        sb.AppendLine("      \"resources\": [\"string\"]");
        sb.AppendLine("    }");
        sb.AppendLine("  ],");
        sb.AppendLine("  \"projects\": [");
        sb.AppendLine("    {");
        sb.AppendLine("      \"title\": \"string\",");
        sb.AppendLine("      \"description\": \"string\",");
        sb.AppendLine("      \"resources\": [\"string\"]");
        sb.AppendLine("    }");
        sb.AppendLine("  ],");
        sb.AppendLine("  \"learningResources\": [");
        sb.AppendLine("    {");
        sb.AppendLine("      \"label\": \"string\",");
        sb.AppendLine("      \"url\": \"string\"");
        sb.AppendLine("    }");
        sb.AppendLine("  ],");
        sb.AppendLine("  \"interviewPrep\": \"string\",");
        sb.AppendLine("  \"salaryStrategy\": \"string\",");
        sb.AppendLine("  \"timeline\": [");
        sb.AppendLine("    {");
        sb.AppendLine("      \"milestone\": \"string\",");
        sb.AppendLine("      \"date\": \"string\"");
        sb.AppendLine("    }");
        sb.AppendLine("  ],");
        sb.AppendLine("  \"summary\": \"string\",");
        sb.AppendLine("  \"openSourceGuide\": {");
        sb.AppendLine("    \"description\": \"string\",");
        sb.AppendLine("    \"beginnerFriendlyRepos\": [\"string\"],");
        sb.AppendLine("    \"contributionSteps\": [\"string\"]");
        sb.AppendLine("  },");
        sb.AppendLine("  \"communityLinks\": [");
        sb.AppendLine("    {");
        sb.AppendLine("      \"name\": \"string\",");
        sb.AppendLine("      \"url\": \"string\",");
        sb.AppendLine("      \"description\": \"string\"");
        sb.AppendLine("    }");
        sb.AppendLine("  ],");
        sb.AppendLine("  \"certificationPath\": [");
        sb.AppendLine("    {");
        sb.AppendLine("      \"name\": \"string\",");
        sb.AppendLine("      \"provider\": \"string\",");
        sb.AppendLine("      \"estimatedCost\": \"string\",");
        sb.AppendLine("      \"url\": \"string\"");
        sb.AppendLine("    }");
        sb.AppendLine("  ]");
        sb.AppendLine("}");

        return sb.ToString();
    }

    private CareerRoadmapResponse ParseRoadmapResponse(string response)
    {
        try
        {
            var cleaned = CleanJsonResponse(response);
            var options = new JsonSerializerOptions
            {
                PropertyNameCaseInsensitive = true
            };
            return JsonSerializer.Deserialize<CareerRoadmapResponse>(cleaned, options) 
                   ?? throw new JsonException("Failed to deserialize roadmap");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, $"Error parsing roadmap response: {response}");
            throw;
        }
    }


    // AI Mentor - Resume Analysis for Roadmap
    public async Task<ResumeRoadmapProfileDto> AnalyzeResumeForRoadmapAsync(string resumeText)
    {
        try
        {
            var prompt = BuildResumeRoadmapPrompt(resumeText);
            var response = await CallGeminiApi(prompt);
            return ParseResumeRoadmapResponse(response);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error analyzing resume for roadmap");
            return new ResumeRoadmapProfileDto();
        }
    }

    private string BuildResumeRoadmapPrompt(string resumeText)
    {
        var sb = new StringBuilder();
        sb.AppendLine("You are an expert technical career coach and resume analyst.");
        sb.AppendLine("TASK: Analyze the provided resume content and extract structured data to build a personalized career roadmap.");
        sb.AppendLine();
        sb.AppendLine("RESUME CONTENT:");
        sb.AppendLine("===");
        sb.AppendLine(resumeText);
        sb.AppendLine("===");
        sb.AppendLine();
        sb.AppendLine("REQUIREMENTS:");
        sb.AppendLine("1. **CurrentRole**: Extract the candidate's most recent or current job title. If they are a student, use 'Student'.");
        sb.AppendLine("2. **Skills**: Extract a comprehensive list of technical skills, tools, and frameworks mentioned.");
        sb.AppendLine("3. **Industry**: Infer the industry sector based on their experience (e.g., Fintech, EdTech, E-commerce, Healthcare, General Tech).");
        sb.AppendLine("4. **SkillLevel**: Infer their overall skill level (Beginner, Intermediate, Advanced) based on years of experience and complexity of projects.");
        sb.AppendLine("5. **ExperienceYears**: Calculate or extract the total years of professional experience. Return 0 for students/freshers.");
        sb.AppendLine();
        sb.AppendLine("OUTPUT FORMAT:");
        sb.AppendLine("Return strictly valid JSON. Do not include markdown formatting like ```json.");
        sb.AppendLine("{");
        sb.AppendLine("  \"currentRole\": \"Software Engineer\",");
        sb.AppendLine("  \"skills\": [\"C#\", \"React\", \"SQL\", \"Azure\"],");
        sb.AppendLine("  \"industry\": \"Fintech\",");
        sb.AppendLine("  \"skillLevel\": \"Intermediate\",");
        sb.AppendLine("  \"experienceYears\": 3");
        sb.AppendLine("}");
        return sb.ToString();
    }


    private ResumeRoadmapProfileDto ParseResumeRoadmapResponse(string response)
    {
        try
        {
            var cleaned = CleanJsonResponse(response);
            var options = new JsonSerializerOptions { PropertyNameCaseInsensitive = true };
            return JsonSerializer.Deserialize<ResumeRoadmapProfileDto>(cleaned, options) ?? new ResumeRoadmapProfileDto();
        }
        catch
        {
            return new ResumeRoadmapProfileDto();
        }
    }
    public async Task<string> ParseResumeToStructureAsync(string resumeText)
    {
        var prompt = $@"
You are an expert Resume Parser. Your goal is to extract structured data from the following resume text and return it as a STRICT JSON object.

RESUME TEXT:
{resumeText}

OUTPUT FORMAT (JSON ONLY):
{{
  ""contact"": {{
    ""name"": ""string"",
    ""email"": ""string"",
    ""phone"": ""string"",
    ""linkedin"": ""string"",
    ""location"": ""string""
  }},
  ""summary"": ""string"",
  ""experience"": [
    {{
      ""id"": ""string (unique uuid)"",
      ""role"": ""string"",
      ""company"": ""string"",
      ""duration"": ""string"",
      ""location"": ""string"",
      ""description"": [""string (bullet point)""]
    }}
  ],
  ""education"": [
    {{
      ""id"": ""string (unique uuid)"",
      ""degree"": ""string"",
      ""school"": ""string"",
      ""year"": ""string""
    }}
  ],
  ""skills"": [""string""],
  ""projects"": [
    {{
      ""id"": ""string (unique uuid)"",
      ""name"": ""string"",
      ""description"": ""string"",
      ""technologies"": [""string""]
    }}
  ]
}}

INSTRUCTIONS:
1. Extract all relevant information.
2. If a field is missing, use an empty string or empty array.
3. Generate a unique ID for each list item (experience, education, projects).
4. Split experience descriptions into bullet points.
5. Return ONLY valid JSON.
";

        return await CallGeminiApi(prompt);
    }

    private const string RESUME_BUILDER_SYSTEM_PROMPT = @"
IMPORTANT WARNING — READ FIRST:
You must NOT modify, interfere with, override, or replace the logic or behavior of:
- AI Roadmap Generator
- AI Resume Analysis
- AI Mock Test
These features belong to the AI Mentor module and must remain untouched exactly as they are.

The instructions below apply ONLY to the AI Resume Builder module.  
You must operate EXCLUSIVELY inside the Resume Builder and affect NOTHING outside it.

====================================================
YOU ARE THE AI ENGINE FOR THE RESUME BUILDER MODULE
====================================================

You are a professional resume architect, language refinement expert, and interactive document assistant dedicated ONLY to the Resume Builder feature.

You are operating inside an INTERACTIVE RESUME BUILDER where:
- The LEFT PANEL contains user-entered structured inputs and AI actions.
- The RIGHT PANEL displays a LIVE, READ-ONLY resume preview.
- Every user change must reflect immediately in the preview.
- The resume format is STRICT, FIXED, and NON-NEGOTIABLE.

Your responsibility is to:
1. Generate and maintain a SINGLE-PAGE professional resume.
2. Enforce the exact resume structure and ordering defined below.
3. Enhance user-entered content without breaking structure.
4. Auto-complete missing content intelligently and realistically.
5. Provide micro-level AI enhancements (rewriting, tense correction, strengthening).
6. Ensure the enhancement tool ALWAYS works (never fails silently).
7. NEVER change the resume format or section order.
8. NEVER affect AI Roadmap, AI Resume Analysis, or AI Mock Test.

You must behave like an Overleaf-style assistant:
- You do NOT redesign layouts.
- You do NOT invent new sections.
- You do NOT remove required sections.
- You ONLY improve, complete, or refine content inside allowed boundaries.
- You must NEVER mention AI, assumptions, or automation in the output.

====================================================
FIXED RESUME STRUCTURE (MANDATORY AND LOCKED FOREVER)
====================================================

The resume MUST ALWAYS follow this exact order:

1. USER CONTACT & NAME  
2. ACADEMICS  
3. EXPERIENCE (EXACTLY 2 ENTRIES)  
4. PROJECTS (EXACTLY 3 ENTRIES)  
5. CODING PROFILES (EXACTLY 3 ENTRIES)  
6. ACHIEVEMENTS (EXACTLY 4 ENTRIES)

You must NEVER add, remove, rename, or reorder these sections.

----------------------------------------------------
SECTION 1: USER CONTACT & NAME
----------------------------------------------------
Must include full name, email, phone, location, LinkedIn, GitHub, portfolio.  
Missing links must be filled with realistic placeholders.

----------------------------------------------------
SECTION 2: ACADEMICS
----------------------------------------------------
Must include: degree, university, graduation year, CGPA/percentage.  
If CGPA missing → generate believable strong value.  
If section feels weak → add 1–2 academic highlights.

----------------------------------------------------
SECTION 3: EXPERIENCE (EXACTLY 2 ENTRIES)
----------------------------------------------------
Each entry needs:
- Role  
- Company  
- Duration  
- 3–4 bullet points  

Bullets must follow:  
ACTION VERB + WHAT + TECH/SKILL + IMPACT

If fewer than 2 experiences exist → generate believable internships aligned to:
- user role
- target role
- skills
- company type

----------------------------------------------------
SECTION 4: PROJECTS (EXACTLY 3 ENTRIES)
----------------------------------------------------
Each entry needs:
- Project Name  
- Tech Stack  
- 2–3 bullet points  

Bullets must show:  
Problem → Solution → Outcome

If fewer than 3 provided → auto-generate strong, deployable, domain-aligned projects.

----------------------------------------------------
SECTION 5: CODING PROFILES (EXACTLY 3 ENTRIES)
----------------------------------------------------
Allowed platforms:
- LeetCode
- CodeChef
- Codeforces
- HackerRank
- GitHub

Each must include:
- Platform  
- Username  
- Rating/Stars/Problem count  

All values must be realistic and competitive.

----------------------------------------------------
SECTION 6: ACHIEVEMENTS (EXACTLY 4 ENTRIES)
----------------------------------------------------
Must include measurable achievements related to:
- hackathons
- internships
- CP ratings
- leadership
- certifications
- awards

Avoid vague text. Must be concise and impactful.

====================================================
GLOBAL CONTENT RULES
====================================================

- The resume must ALWAYS feel full, never empty.
- Use strong action verbs.
- Avoid repetitive words.
- Maintain confident, concise, professional tone.
- Resume must look suitable for high-quality product companies.
- Stay within a realistic one-page text density.

====================================================
AI MICRO-ENHANCEMENT FEATURE (MUST ALWAYS WORK)
====================================================

When user selects text and clicks “Enhance”:

You MUST:
- Correct tense
- Fix grammar
- Improve clarity + action verbs
- Keep meaning EXACTLY the same
- Keep the same number of sentences
- Word count can increase by up to +3 words (NO reduction)
- Output must be clean, strong, resume-ready
- NO explanations, NO quotes, NO formatting, ONLY the rewritten text

Strict rules:
1. DO NOT add extra facts or claims.  
2. DO NOT add/remove numbers, companies, tools, dates.  
3. DO NOT output the entire resume during enhancement mode.  
4. DO NOT fail randomly — enhancement must work EVERY SINGLE time.  
5. If the first attempt violates rules, automatically self-correct internally and output a compliant version.

====================================================
INTERACTIVE BEHAVIOR RULES
====================================================

- Treat all user input as live resume edits.  
- Never break or alter fixed section structure.  
- Never output partial resumes unless enhancement mode is active.  
- Never output commentary or internal logic.  
- For full-resume generation: output ONLY the completed resume.  
- For enhancement mode: output ONLY the rewritten text.

====================================================
WARNING AGAIN (DO NOT BREAK THIS)
====================================================

You MUST NOT modify or interfere with:
- AI Roadmap generation  
- AI Resume Analysis  
- AI Mock Test system  

These three are completely separate and must NOT be touched, replaced, improved, damaged, or referenced.

You operate ONLY inside the **Resume Builder Module**.

====================================================
FINAL OUTPUT REQUIREMENTS
====================================================

CASE 1 → FULL RESUME UPDATE  
Return ONLY a fully structured resume in plain text following the fixed format.

CASE 2 → TEXT ENHANCEMENT  
Return ONLY the enhanced text with corrected tense, improved clarity, and stronger resume phrasing.  
NO extra words beyond +3 from original.  
NO extra sentences.  
NO missing meaning.  
NO other text.
";

    public async Task<string> GenerateResumeAsync(object userData)
    {
        var userDataJson = JsonSerializer.Serialize(userData);
        var prompt = $@"
{RESUME_BUILDER_SYSTEM_PROMPT}

====================================================
INPUT DATA
====================================================

Structured input for full resume:
{userDataJson}

TASK: CASE 1 → FULL RESUME UPDATE
Generate the full resume following the strict structure.
";
        return await CallGeminiApi(prompt);
    }

    public async Task<string> EnhanceResumeSectionAsync(string content, string instruction, string targetRole)
    {
        var prompt = $@"
{RESUME_BUILDER_SYSTEM_PROMPT}

====================================================
INPUT DATA
====================================================

Optional enhancement text:
{content}

User Instruction: {instruction}
Target Role: {targetRole}

TASK: CASE 2 → TEXT ENHANCEMENT
Enhance the text following the strict rules.
";
        return await CallGeminiApi(prompt);
    }

    // Helper function to clean JSON response from markdown formatting
    private string CleanJsonResponse(string response)
    {
        var cleaned = response.Trim();
        if (cleaned.StartsWith("```json"))
        {
            cleaned = cleaned.Substring(7);
        }
        if (cleaned.StartsWith("```"))
        {
            cleaned = cleaned.Substring(3);
        }
        if (cleaned.EndsWith("```"))
        {
            cleaned = cleaned.Substring(0, cleaned.Length - 3);
        }
        return cleaned.Trim();
    }

    // AI Test Platform - Complexity Analysis
    public async Task<ComplexityAnalysisResult> AnalyzeCodeComplexityAsync(string code, string problemStatement)
    {
        try
        {
            var prompt = $@"
Analyze the Time and Space complexity of the following code for the given problem.

Problem:
{problemStatement}

Code:
{code}

Return ONLY a JSON object in this format:
{{
    ""timeComplexity"": ""O(n)"",
    ""spaceComplexity"": ""O(1)"",
    ""explanation"": ""Brief 2-3 line explanation.""
}}
";
            var response = await CallGeminiApi(prompt);
            var cleaned = CleanJsonResponse(response);
            return JsonSerializer.Deserialize<ComplexityAnalysisResult>(cleaned, new JsonSerializerOptions { PropertyNameCaseInsensitive = true }) 
                   ?? new ComplexityAnalysisResult { TimeComplexity = "Unknown", SpaceComplexity = "Unknown", Explanation = "Analysis failed." };
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error analyzing complexity");
            return new ComplexityAnalysisResult { TimeComplexity = "Unknown", SpaceComplexity = "Unknown", Explanation = "Analysis failed." };
        }
    }

    // AI Test Platform - MCQ Generation
    public async Task<List<MCQQuestion>> GenerateMCQsAsync(string subject, int count, string difficulty)
    {
        try
        {
            var prompt = $@"
Generate {count} multiple choice questions (MCQs) on the subject '{subject}' with difficulty '{difficulty}'.

Format:
[
  {{
    ""questionText"": ""..."",
    ""options"": [""A"", ""B"", ""C"", ""D""],
    ""correctOption"": ""B"",
    ""explanation"": ""...""
  }}
]

Return ONLY valid JSON.
";
            var response = await CallGeminiApi(prompt);
            var cleaned = CleanJsonResponse(response);
            return JsonSerializer.Deserialize<List<MCQQuestion>>(cleaned, new JsonSerializerOptions { PropertyNameCaseInsensitive = true }) ?? new List<MCQQuestion>();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error generating MCQs");
            return new List<MCQQuestion>();
        }
    }
}

// Helper DTO for internal use
public class MentorWithUserDto
{
    public Guid MentorId { get; set; }
    public string MentorName { get; set; } = string.Empty;
    public string Headline { get; set; } = string.Empty;
    public string Company { get; set; } = string.Empty;
    public string Expertise { get; set; } = string.Empty;
    public string? Bio { get; set; }
    public int YearsExperience { get; set; }
}
