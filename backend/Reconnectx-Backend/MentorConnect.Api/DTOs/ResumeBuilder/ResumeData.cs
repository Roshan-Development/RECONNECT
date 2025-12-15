namespace MentorConnect.Api.DTOs.ResumeBuilder;

public class ResumeData
{
    public ContactInfo Contact { get; set; } = new();
    public AcademicInfo Academics { get; set; } = new();
    public List<ExperienceEntry> Experience { get; set; } = new();
    public List<ProjectEntry> Projects { get; set; } = new();
    public List<CodingProfile> CodingProfiles { get; set; } = new();
    public List<string> Achievements { get; set; } = new();
    public List<CustomSection> CustomSections { get; set; } = new();
}
