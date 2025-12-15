// components/ResumeBuilder/EditorPanel.tsx
import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Plus, Trash2, Sparkles, Loader2 } from 'lucide-react';
import { ResumeData, ExperienceEntry, ProjectEntry } from '@/types/resumeBuilder';

interface EditorPanelProps {
    resumeData: ResumeData;
    setResumeData: (data: ResumeData) => void;
    onEnhanceField: (text: string) => Promise<string>;
    targetRole: string;
    setTargetRole: (role: string) => void;
}

export function EditorPanel({ resumeData, setResumeData, onEnhanceField, targetRole, setTargetRole }: EditorPanelProps) {
    // Track which field is being enhanced
    const [enhancingField, setEnhancingField] = useState<string | null>(null);

    const updateField = (section: keyof ResumeData, field: string, value: unknown) => {
        setResumeData({
            ...resumeData,
            [section]: {
                ...(resumeData[section] as Record<string, unknown>),
                [field]: value
            }
        });
    };

    const addExperience = () => {
        setResumeData({
            ...resumeData,
            experience: [
                ...resumeData.experience,
                { role: '', company: '', duration: '', bullets: ['', ''] }
            ]
        });
    };

    const removeExperience = (index: number) => {
        setResumeData({
            ...resumeData,
            experience: resumeData.experience.filter((_, i) => i !== index)
        });
    };

    const updateExperience = (index: number, field: keyof ExperienceEntry, value: unknown) => {
        const updated = [...resumeData.experience];
        updated[index] = { ...updated[index], [field]: value };
        setResumeData({ ...resumeData, experience: updated });
    };

    const addProject = () => {
        setResumeData({
            ...resumeData,
            projects: [
                ...resumeData.projects,
                { name: '', tech: [], bullets: ['', ''] }
            ]
        });
    };

    const removeProject = (index: number) => {
        setResumeData({
            ...resumeData,
            projects: resumeData.projects.filter((_, i) => i !== index)
        });
    };

    const updateProject = (index: number, field: keyof ProjectEntry, value: unknown) => {
        const updated = [...resumeData.projects];
        updated[index] = { ...updated[index], [field]: value };
        setResumeData({ ...resumeData, projects: updated });
    };

    // Enhanced field handler with loading state
    const handleEnhance = async (fieldId: string, currentText: string, onUpdate: (newText: string) => void) => {
        if (!currentText.trim()) return;

        setEnhancingField(fieldId);
        try {
            const enhanced = await onEnhanceField(currentText);
            onUpdate(enhanced);
        } finally {
            setEnhancingField(null);
        }
    };

    return (
        <div className="space-y-6">
            <div>
                <Label>Target Role</Label>
                <Input
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    placeholder="e.g., Software Engineer"
                />
            </div>

            {/* Contact Section */}
            <div className="space-y-4">
                <h3 className="font-semibold text-lg">1. Contact & Name</h3>
                <div className="space-y-3">
                    <div>
                        <Label>Full Name</Label>
                        <Input
                            value={resumeData.contact.fullName}
                            onChange={(e) => updateField('contact', 'fullName', e.target.value)}
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <Label>Email</Label>
                            <Input
                                type="email"
                                value={resumeData.contact.email}
                                onChange={(e) => updateField('contact', 'email', e.target.value)}
                            />
                        </div>
                        <div>
                            <Label>Phone</Label>
                            <Input
                                value={resumeData.contact.phone}
                                onChange={(e) => updateField('contact', 'phone', e.target.value)}
                            />
                        </div>
                    </div>
                    <div>
                        <Label>Location</Label>
                        <Input
                            value={resumeData.contact.location}
                            onChange={(e) => updateField('contact', 'location', e.target.value)}
                        />
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                        <div>
                            <Label>LinkedIn</Label>
                            <Input
                                value={resumeData.contact.linkedIn}
                                onChange={(e) => updateField('contact', 'linkedIn', e.target.value)}
                                placeholder="https://linkedin.com/in/..."
                            />
                        </div>
                        <div>
                            <Label>GitHub</Label>
                            <Input
                                value={resumeData.contact.gitHub}
                                onChange={(e) => updateField('contact', 'gitHub', e.target.value)}
                                placeholder="https://github.com/..."
                            />
                        </div>
                        <div>
                            <Label>Portfolio</Label>
                            <Input
                                value={resumeData.contact.portfolio}
                                onChange={(e) => updateField('contact', 'portfolio', e.target.value)}
                                placeholder="https://yoursite.com"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Academics Section */}
            <div className="space-y-4">
                <h3 className="font-semibold text-lg">2. Academics</h3>
                <div className="space-y-3">
                    <div>
                        <Label>Degree</Label>
                        <Input
                            value={resumeData.academics.degree}
                            onChange={(e) => updateField('academics', 'degree', e.target.value)}
                            placeholder="e.g., B.E. Computer Science"
                        />
                    </div>
                    <div>
                        <Label>College/University</Label>
                        <Input
                            value={resumeData.academics.college}
                            onChange={(e) => updateField('academics', 'college', e.target.value)}
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <Label>Year</Label>
                            <Input
                                value={resumeData.academics.year}
                                onChange={(e) => updateField('academics', 'year', e.target.value)}
                                placeholder="2024"
                            />
                        </div>
                        <div>
                            <Label>CGPA/Percentage</Label>
                            <Input
                                value={resumeData.academics.score}
                                onChange={(e) => updateField('academics', 'score', e.target.value)}
                                placeholder="8.5 CGPA"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Experience Section */}
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-lg">3. Experience</h3>
                    <Button onClick={addExperience} size="sm" variant="outline">
                        <Plus className="w-4 h-4 mr-1" />
                        Add
                    </Button>
                </div>
                {resumeData.experience.map((exp, idx) => (
                    <div key={idx} className="border rounded-lg p-4 space-y-3 relative">
                        <Button
                            onClick={() => removeExperience(idx)}
                            size="sm"
                            variant="ghost"
                            className="absolute top-2 right-2"
                        >
                            <Trash2 className="w-4 h-4" />
                        </Button>
                        <Input
                            value={exp.role}
                            onChange={(e) => updateExperience(idx, 'role', e.target.value)}
                            placeholder="Role"
                        />
                        <div className="grid grid-cols-2 gap-3">
                            <Input
                                value={exp.company}
                                onChange={(e) => updateExperience(idx, 'company', e.target.value)}
                                placeholder="Company"
                            />
                            <Input
                                value={exp.duration}
                                onChange={(e) => updateExperience(idx, 'duration', e.target.value)}
                                placeholder="Jun 2024 - Sep 2024"
                            />
                        </div>
                        <Label>Bullets</Label>
                        {exp.bullets.map((bullet, bidx) => (
                            <div key={bidx} className="flex gap-2">
                                <Textarea
                                    value={bullet}
                                    onChange={(e) => {
                                        const updated = [...exp.bullets];
                                        updated[bidx] = e.target.value;
                                        updateExperience(idx, 'bullets', updated);
                                    }}
                                    rows={2}
                                    placeholder="Describe your achievement..."
                                />
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    disabled={enhancingField === `exp-${idx}-${bidx}` || !bullet.trim()}
                                    onClick={() => handleEnhance(
                                        `exp-${idx}-${bidx}`,
                                        bullet,
                                        (newText) => {
                                            const updated = [...exp.bullets];
                                            updated[bidx] = newText;
                                            updateExperience(idx, 'bullets', updated);
                                        }
                                    )}
                                    title="Enhance with AI"
                                >
                                    {enhancingField === `exp-${idx}-${bidx}` ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                    ) : (
                                        <Sparkles className="w-4 h-4" />
                                    )}
                                </Button>
                            </div>
                        ))}
                        <Button
                            onClick={() => updateExperience(idx, 'bullets', [...exp.bullets, ''])}
                            size="sm"
                            variant="outline"
                        >
                            Add Bullet
                        </Button>
                    </div>
                ))}
            </div>

            {/* Projects Section */}
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-lg">4. Projects</h3>
                    <Button onClick={addProject} size="sm" variant="outline">
                        <Plus className="w-4 h-4 mr-1" />
                        Add
                    </Button>
                </div>
                {resumeData.projects.map((proj, idx) => (
                    <div key={idx} className="border rounded-lg p-4 space-y-3 relative">
                        <Button
                            onClick={() => removeProject(idx)}
                            size="sm"
                            variant="ghost"
                            className="absolute top-2 right-2"
                        >
                            <Trash2 className="w-4 h-4" />
                        </Button>
                        <Input
                            value={proj.name}
                            onChange={(e) => updateProject(idx, 'name', e.target.value)}
                            placeholder="Project Name"
                        />
                        <Input
                            value={proj.tech.join(', ')}
                            onChange={(e) => updateProject(idx, 'tech', e.target.value.split(',').map(t => t.trim()))}
                            placeholder="Tech Stack (comma-separated)"
                        />
                        <Label>Bullets</Label>
                        {proj.bullets.map((bullet, bidx) => (
                            <div key={bidx} className="flex gap-2">
                                <Textarea
                                    value={bullet}
                                    onChange={(e) => {
                                        const updated = [...proj.bullets];
                                        updated[bidx] = e.target.value;
                                        updateProject(idx, 'bullets', updated);
                                    }}
                                    rows={2}
                                    placeholder="Describe what you built..."
                                />
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    disabled={enhancingField === `proj-${idx}-${bidx}` || !bullet.trim()}
                                    onClick={() => handleEnhance(
                                        `proj-${idx}-${bidx}`,
                                        bullet,
                                        (newText) => {
                                            const updated = [...proj.bullets];
                                            updated[bidx] = newText;
                                            updateProject(idx, 'bullets', updated);
                                        }
                                    )}
                                    title="Enhance with AI"
                                >
                                    {enhancingField === `proj-${idx}-${bidx}` ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                    ) : (
                                        <Sparkles className="w-4 h-4" />
                                    )}
                                </Button>
                            </div>
                        ))}
                        <Button
                            onClick={() => updateProject(idx, 'bullets', [...proj.bullets, ''])}
                            size="sm"
                            variant="outline"
                        >
                            Add Bullet
                        </Button>
                    </div>
                ))}
            </div>

            {/* Coding Profiles - Simplified */}
            <div className="space-y-4">
                <h3 className="font-semibold text-lg">5. Coding Profiles</h3>
                <div className="text-sm text-muted-foreground">
                    Auto-generated based on your contact info. Edit if needed.
                </div>
            </div>

            {/* Achievements - Simplified */}
            <div className="space-y-4">
                <h3 className="font-semibold text-lg">6. Achievements</h3>
                <Textarea
                    value={resumeData.achievements.join('\n')}
                    onChange={(e) => setResumeData({ ...resumeData, achievements: e.target.value.split('\n') })}
                    rows={5}
                    placeholder="One achievement per line"
                />
            </div>
        </div>
    );
}
