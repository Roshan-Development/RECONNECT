using Microsoft.AspNetCore.Mvc;
using Google.GenAI;
using System.Text.Json;

namespace MentorMenteechatapp.Chatbot
{
    [ApiController]
    [Route("api/[controller]")]
    public class RoadmapController : ControllerBase
    {
        private readonly IConfiguration _config;

        public RoadmapController(IConfiguration config)
        {
            _config = config;
        }

        [HttpPost("generate")]
        public async Task<IActionResult> Generate(
            [FromBody] Dictionary<string, JsonElement> req)
        {
            // Extract fields safely
            string company = req.GetValueOrDefault("company").GetString() ?? "";
            string role = req.GetValueOrDefault("role").GetString() ?? "";
            string sector = req.GetValueOrDefault("sector").GetString() ?? "";
            string salary = req.GetValueOrDefault("salary").GetString() ?? "";

            int timeframe = req.GetValueOrDefault("timeframeMonths").GetInt32();
            int hours = req.GetValueOrDefault("hoursPerWeek").GetInt32();

            // Load API key
            string ? apiKey = _config["GenAI:ApiKey"];
            if (string.IsNullOrWhiteSpace(apiKey))
                return BadRequest(new { error = "Missing API key." });

            // Strict JSON template
            string prompt = $@"
Return STRICT JSON ONLY. Do NOT include ```json``` or backticks.

JSON FORMAT:
{{
  ""overview"": ""string"",
  ""goalBreakdown"": [
    {{
      ""timeframe"": ""string"",
      ""focus"": ""string"",
      ""activities"": ""string"",
      ""resources"": [""string""]
    }}
  ],
  ""weeklySchedule"": [
    {{
      ""week"": ""string"",
      ""focus"": ""string"",
      ""tasks"": ""string"",
      ""resources"": [""string""]
    }}
  ],
  ""projects"": [
    {{
      ""title"": ""string"",
      ""description"": ""string"",
      ""resources"": [""string""]
    }}
  ],
  ""learningResources"": [
    {{
      ""label"": ""string"",
      ""url"": ""string""
    }}
  ],
  ""interviewPrep"": ""string"",
  ""salaryStrategy"": ""string"",
  ""timeline"": [
    {{
      ""milestone"": ""string"",
      ""date"": ""string""
    }}
  ],
  ""summary"": ""string""
}}

User Inputs:
company: {company}
role: {role}
sector: {sector}
salary: {salary}
timeframe_months: {timeframe}
hours_per_week: {hours}
";

            try
            {
                var client = new Client(apiKey: apiKey);

                var response = await client.Models.GenerateContentAsync(
                    model: "gemini-2.0-flash",
                    contents: prompt
                );

                string? raw = response?.Candidates?[0]?.Content?.Parts?[0]?.Text;

                if (string.IsNullOrWhiteSpace(raw))
                    return BadRequest(new { error = "Empty response from model." });

                // CLEAN Gemini wrappers (```json ... ```)
                string cleaned = raw
                    .Replace("```json", "", StringComparison.OrdinalIgnoreCase)
                    .Replace("```", "")
                    .Trim();

                try
                {
                    var parsed = JsonSerializer.Deserialize<object>(cleaned);
                    return Ok(new { roadmap = parsed });
                }
                catch (Exception jsonEx)
                {
                    return BadRequest(new
                    {
                        error = "Invalid JSON returned after cleaning.",
                        original = raw,
                        cleaned = cleaned,
                        detail = jsonEx.Message
                    });
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    error = ex.Message,
                    detail = ex.StackTrace
                });
            }
        }
    }
}
