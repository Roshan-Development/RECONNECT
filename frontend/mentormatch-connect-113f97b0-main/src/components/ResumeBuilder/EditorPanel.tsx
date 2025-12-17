// components/ResumeBuilder/EditorPanel.tsx
import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Plus, Trash2, Sparkles, Loader2, Wand2 } from 'lucide-react';
import { ResumeData, ExperienceEntry, ProjectEntry } from '@/types/resumeBuilder';
import { motion, AnimatePresence } from 'framer-motion';

interface EditorPanelProps {
    resumeData: ResumeData;
    setResumeData: (data: ResumeData) => void;
    onEnhanceField: (text: string) => Promise<string>;
    onFillField: (text: string) => Promise<string>;
    targetRole: string;
    setTargetRole: (role: string) => void;
    enhancedFieldId: string | null;
    setEnhancedFieldId: (id: string | null) => void;
}

export function EditorPanel({
    resumeData,
    setResumeData,
    onEnhanceField,
    onFillField,
    targetRole,
    setTargetRole,
    enhancedFieldId,
    setEnhancedFieldId
}: EditorPanelProps) {
    // Track which field is being enhanced
    const [enhancingField, setEnhancingField] = useState<string | null>(null);
    // Track which field is being filled
    const [fillingField, setFillingField] = useState<string | null>(null);

    // Helper to count words
    const countWords = (text: string) => text.trim().split(/\s+/).filter(w => w.length > 0).length;

    // Local state for enhancedFieldId removed in favor of prop

    const updateField = (section: keyof ResumeData, field: string, value: unknown) => {
        setResumeData({
            ...resumeData,
            [section]: {
                ...(resumeData[section] as unknown as Record<string, unknown>),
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
            setEnhancedFieldId(fieldId);
        } finally {
            setEnhancingField(null);
        }
    };

    // Fill field handler (for expanding 2+ words into 9-11 action words)
    const handleFill = async (fieldId: string, currentText: string, onUpdate: (newText: string) => void) => {
        if (countWords(currentText) < 2) return;

        setFillingField(fieldId);
        try {
            const filled = await onFillField(currentText);
            onUpdate(filled);
            setEnhancedFieldId(fieldId);
        } finally {
            setFillingField(null);
        }
    };

    // Animation variants for the magical effect
    const magicGlowVariants = {
        initial: { boxShadow: "0 0 0 rgba(0,0,0,0)", scale: 1 },
        animate: {
            boxShadow: [
                "0 0 0 rgba(168, 85, 247, 0)",
                "0 0 20px rgba(168, 85, 247, 0.6)",
                "0 0 10px rgba(168, 85, 247, 0.3)",
                "0 0 0 rgba(168, 85, 247, 0)"
            ],
            scale: [1, 1.02, 1],
            transition: { duration: 1.5 }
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
                            <div key={bidx} className="flex gap-2 relative">
                                <motion.div
                                    className="flex-1 relative"
                                    variants={magicGlowVariants}
                                    initial="initial"
                                    animate={enhancedFieldId === `exp-${idx}-${bidx}` ? "animate" : "initial"}
                                >
                                    <Textarea
                                        value={bullet}
                                        onChange={(e) => {
                                            const updated = [...exp.bullets];
                                            updated[bidx] = e.target.value;
                                            updateExperience(idx, 'bullets', updated);
                                        }}
                                        rows={2}
                                        placeholder="Describe your achievement..."
                                        className={enhancedFieldId === `exp-${idx}-${bidx}` ? "border-purple-500" : ""}
                                    />
                                    <AnimatePresence>
                                        {enhancedFieldId === `exp-${idx}-${bidx}` && (
                                            <motion.div
                                                initial={{ opacity: 0, scale: 0.5, y: 10 }}
                                                animate={{ opacity: 1, scale: 1, y: -20 }}
                                                exit={{ opacity: 0 }}
                                                className="absolute -top-2 right-4 text-purple-600 font-bold text-sm flex items-center gap-1 bg-white px-2 py-1 rounded-full shadow-sm"
                                            >
                                                <Sparkles className="w-3 h-3" /> Enhanced!
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </motion.div>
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
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    disabled={fillingField === `exp-${idx}-${bidx}` || countWords(bullet) < 2}
                                    onClick={() => handleFill(
                                        `exp-${idx}-${bidx}`,
                                        bullet,
                                        (newText) => {
                                            const updated = [...exp.bullets];
                                            updated[bidx] = newText;
                                            updateExperience(idx, 'bullets', updated);
                                        }
                                    )}
                                    title="Fill to 9-11 words (min 2 words required)"
                                >
                                    {fillingField === `exp-${idx}-${bidx}` ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                    ) : (
                                        <Wand2 className="w-4 h-4" />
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
                            <div key={bidx} className="flex gap-2 relative">
                                <motion.div
                                    className="flex-1 relative"
                                    variants={magicGlowVariants}
                                    initial="initial"
                                    animate={enhancedFieldId === `proj-${idx}-${bidx}` ? "animate" : "initial"}
                                >
                                    <Textarea
                                        value={bullet}
                                        onChange={(e) => {
                                            const updated = [...proj.bullets];
                                            updated[bidx] = e.target.value;
                                            updateProject(idx, 'bullets', updated);
                                        }}
                                        rows={2}
                                        placeholder="Describe what you built..."
                                        className={enhancedFieldId === `proj-${idx}-${bidx}` ? "border-purple-500" : ""}
                                    />
                                    <AnimatePresence>
                                        {enhancedFieldId === `proj-${idx}-${bidx}` && (
                                            <motion.div
                                                initial={{ opacity: 0, scale: 0.5, y: 10 }}
                                                animate={{ opacity: 1, scale: 1, y: -20 }}
                                                exit={{ opacity: 0 }}
                                                className="absolute -top-2 right-4 text-purple-600 font-bold text-sm flex items-center gap-1 bg-white px-2 py-1 rounded-full shadow-sm"
                                            >
                                                <Sparkles className="w-3 h-3" /> Enhanced!
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </motion.div>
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
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    disabled={fillingField === `proj-${idx}-${bidx}` || countWords(bullet) < 2}
                                    onClick={() => handleFill(
                                        `proj-${idx}-${bidx}`,
                                        bullet,
                                        (newText) => {
                                            const updated = [...proj.bullets];
                                            updated[bidx] = newText;
                                            updateProject(idx, 'bullets', updated);
                                        }
                                    )}
                                    title="Fill to 9-11 words (min 2 words required)"
                                >
                                    {fillingField === `proj-${idx}-${bidx}` ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                    ) : (
                                        <Wand2 className="w-4 h-4" />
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

            {/* Coding Profiles Section */}
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-lg">5. Coding Profiles</h3>
                    <Button
                        onClick={() => setResumeData({
                            ...resumeData,
                            codingProfiles: [...resumeData.codingProfiles, { platform: '', username: '', stat: '' }]
                        })}
                        size="sm"
                        variant="outline"
                    >
                        <Plus className="w-4 h-4 mr-1" />
                        Add
                    </Button>
                </div>
                {resumeData.codingProfiles.length === 0 && (
                    <div className="text-sm text-muted-foreground">
                        Add your coding profiles (LeetCode, HackerRank, CodeForces, etc.)
                    </div>
                )}
                {resumeData.codingProfiles.map((profile, idx) => (
                    <div key={idx} className="border rounded-lg p-4 space-y-3 relative">
                        <Button
                            onClick={() => setResumeData({
                                ...resumeData,
                                codingProfiles: resumeData.codingProfiles.filter((_, i) => i !== idx)
                            })}
                            size="sm"
                            variant="ghost"
                            className="absolute top-2 right-2"
                        >
                            <Trash2 className="w-4 h-4" />
                        </Button>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <Label>Platform</Label>
                                <Input
                                    value={profile.platform}
                                    onChange={(e) => {
                                        const updated = [...resumeData.codingProfiles];
                                        updated[idx] = { ...updated[idx], platform: e.target.value };
                                        setResumeData({ ...resumeData, codingProfiles: updated });
                                    }}
                                    placeholder="LeetCode, HackerRank, etc."
                                />
                            </div>
                            <div>
                                <Label>Username/Profile Link</Label>
                                <Input
                                    value={profile.username}
                                    onChange={(e) => {
                                        const updated = [...resumeData.codingProfiles];
                                        updated[idx] = { ...updated[idx], username: e.target.value };
                                        setResumeData({ ...resumeData, codingProfiles: updated });
                                    }}
                                    placeholder="your_username"
                                />
                            </div>
                        </div>
                        <div>
                            <Label>Stats/Ranking (Optional)</Label>
                            <Input
                                value={profile.stat}
                                onChange={(e) => {
                                    const updated = [...resumeData.codingProfiles];
                                    updated[idx] = { ...updated[idx], stat: e.target.value };
                                    setResumeData({ ...resumeData, codingProfiles: updated });
                                }}
                                placeholder="e.g., 500+ problems solved, Knight rating"
                            />
                        </div>
                    </div>
                ))}
            </div>

            {/* Achievements Section */}
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-lg">6. Achievements</h3>
                    <Button
                        onClick={() => setResumeData({
                            ...resumeData,
                            achievements: [...resumeData.achievements, '']
                        })}
                        size="sm"
                        variant="outline"
                    >
                        <Plus className="w-4 h-4 mr-1" />
                        Add
                    </Button>
                </div>
                {resumeData.achievements.length === 0 && (
                    <div className="text-sm text-muted-foreground">
                        Add your achievements, awards, and recognitions
                    </div>
                )}
                {resumeData.achievements.map((achievement, idx) => (
                    <div key={idx} className="flex gap-2 relative">
                        <motion.div
                            className="flex-1 relative"
                            variants={magicGlowVariants}
                            initial="initial"
                            animate={enhancedFieldId === `achievement-${idx}` ? "animate" : "initial"}
                        >
                            <Textarea
                                value={achievement}
                                onChange={(e) => {
                                    const updated = [...resumeData.achievements];
                                    updated[idx] = e.target.value;
                                    setResumeData({ ...resumeData, achievements: updated });
                                }}
                                rows={2}
                                placeholder="Describe your achievement..."
                                className={enhancedFieldId === `achievement-${idx}` ? "border-purple-500" : ""}
                            />
                            <AnimatePresence>
                                {enhancedFieldId === `achievement-${idx}` && (
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.5, y: 10 }}
                                        animate={{ opacity: 1, scale: 1, y: -20 }}
                                        exit={{ opacity: 0 }}
                                        className="absolute -top-2 right-4 text-purple-600 font-bold text-sm flex items-center gap-1 bg-white px-2 py-1 rounded-full shadow-sm"
                                    >
                                        <Sparkles className="w-3 h-3" /> Enhanced!
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.div>
                        <div className="flex flex-col gap-1">
                            <Button
                                size="sm"
                                variant="ghost"
                                disabled={enhancingField === `achievement-${idx}` || !achievement.trim()}
                                onClick={() => handleEnhance(
                                    `achievement-${idx}`,
                                    achievement,
                                    (newText) => {
                                        const updated = [...resumeData.achievements];
                                        updated[idx] = newText;
                                        setResumeData({ ...resumeData, achievements: updated });
                                    }
                                )}
                                title="Enhance with AI"
                            >
                                {enhancingField === `achievement-${idx}` ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                    <Sparkles className="w-4 h-4" />
                                )}
                            </Button>
                            <Button
                                size="sm"
                                variant="ghost"
                                disabled={fillingField === `achievement-${idx}` || countWords(achievement) < 2}
                                onClick={() => handleFill(
                                    `achievement-${idx}`,
                                    achievement,
                                    (newText) => {
                                        const updated = [...resumeData.achievements];
                                        updated[idx] = newText;
                                        setResumeData({ ...resumeData, achievements: updated });
                                    }
                                )}
                                title="Fill to 9-11 words (min 2 words required)"
                            >
                                {fillingField === `achievement-${idx}` ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                    <Wand2 className="w-4 h-4" />
                                )}
                            </Button>
                            <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => {
                                    const updated = resumeData.achievements.filter((_, i) => i !== idx);
                                    setResumeData({ ...resumeData, achievements: updated });
                                }}
                                title="Remove"
                            >
                                <Trash2 className="w-4 h-4" />
                            </Button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
