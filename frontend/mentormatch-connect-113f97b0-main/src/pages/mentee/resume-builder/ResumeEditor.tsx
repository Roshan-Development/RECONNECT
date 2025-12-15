import React, { useState } from 'react';
import { ResumeData } from './types';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from '@/components/ui/scroll-area';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Wand2, Sparkles, Plus, Trash2, Loader2, Lightbulb, GripVertical, Bold, Italic, List } from 'lucide-react';
import aiMentorApi from '@/api/aiMentorApi';
import { useToast } from '@/hooks/use-toast';
import { ResumeScore } from './ResumeScore';
import { Reorder } from 'framer-motion';

interface ResumeEditorProps {
    data: ResumeData;
    onChange: (newData: ResumeData) => void;
    activeSection: string;
    onSectionChange: (section: string) => void;
}

export const ResumeEditor: React.FC<ResumeEditorProps> = ({ data, onChange, activeSection, onSectionChange }) => {
    const { toast } = useToast();
    const [aiPrompt, setAiPrompt] = useState('');
    const [isEnhancing, setIsEnhancing] = useState(false);
    const [targetRole, setTargetRole] = useState('');
    const [activeTab, setActiveTab] = useState('editor');

    // Helper to update specific fields
    const updateContact = (field: keyof ResumeData['contact'], value: string) => {
        onChange({ ...data, contact: { ...data.contact, [field]: value } });
    };

    // Markdown Helpers
    const insertMarkdown = (symbol: string, wrapper = false) => {
        const activeEl = document.activeElement as HTMLTextAreaElement;
        if (!activeEl || activeEl.tagName !== 'TEXTAREA') return;

        const start = activeEl.selectionStart;
        const end = activeEl.selectionEnd;
        const text = activeEl.value;
        const before = text.substring(0, start);
        const selected = text.substring(start, end);
        const after = text.substring(end);

        let newText = '';
        if (wrapper) {
            newText = `${before}${symbol}${selected}${symbol}${after}`;
        } else {
            newText = `${before}${symbol} ${selected}${after}`;
        }

        // Trigger change manually since we're modifying value directly
        const event = new Event('input', { bubbles: true });
        activeEl.value = newText;
        activeEl.dispatchEvent(event);
    };

    // AI Enhancement Handler
    const handleEnhance = async () => {
        if (!aiPrompt) return;

        let contentToEnhance = '';
        let sectionName = '';

        if (activeSection === 'summary') {
            contentToEnhance = data.summary;
            sectionName = 'Summary';
        } else if (activeSection.startsWith('experience-')) {
            const idx = parseInt(activeSection.split('-')[1]);
            contentToEnhance = data.experience[idx]?.description.join('\n') || '';
            sectionName = 'Experience';
        } else if (activeSection.startsWith('project-')) {
            const idx = parseInt(activeSection.split('-')[1]);
            contentToEnhance = data.projects[idx]?.description || '';
            sectionName = 'Project';
        }

        if (!contentToEnhance) {
            toast({ title: "Select a valid section", description: "Please select a populated section to enhance.", variant: "destructive" });
            return;
        }

        setIsEnhancing(true);
        try {
            const enhanced = await aiMentorApi.enhanceResumeSection(contentToEnhance, aiPrompt, targetRole || 'Professional');

            if (activeSection === 'summary') {
                onChange({ ...data, summary: enhanced });
            } else if (activeSection.startsWith('experience-')) {
                const idx = parseInt(activeSection.split('-')[1]);
                const newExp = [...data.experience];
                newExp[idx].description = enhanced.split('\n').filter(line => line.trim());
                onChange({ ...data, experience: newExp });
            } else if (activeSection.startsWith('project-')) {
                const idx = parseInt(activeSection.split('-')[1]);
                const newProjs = [...data.projects];
                newProjs[idx].description = enhanced;
                onChange({ ...data, projects: newProjs });
            }

            toast({ title: "Enhanced!", description: `${sectionName} has been improved by AI.` });
            setAiPrompt('');
        } catch (error) {
            console.error(error);
            toast({ title: "Error", description: "Failed to enhance content.", variant: "destructive" });
        } finally {
            setIsEnhancing(false);
        }
    };

    const suggestions = [
        { label: "Make it punchy", prompt: "Rewrite this to be more punchy, concise, and impactful using strong action verbs." },
        { label: "Focus on Leadership", prompt: "Rewrite this to highlight leadership, mentoring, and ownership of projects." },
        { label: "Quantify Results", prompt: "Rewrite this to emphasize metrics, numbers, and quantifiable achievements." },
        { label: "Tech Giant Style", prompt: "Rewrite this in the style of a Google/Meta engineer resume (STAR method)." },
        { label: "Fix Grammar", prompt: "Fix any grammar issues and improve flow without changing the meaning." },
    ];

    return (
        <div className="flex flex-col h-full bg-card border-r border-border/10">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
                <div className="px-4 py-2 border-b border-border/10 bg-muted/20">
                    <TabsList className="w-full grid grid-cols-2">
                        <TabsTrigger value="editor">Editor</TabsTrigger>
                        <TabsTrigger value="ai" className="relative">
                            AI Assistant
                            <Sparkles className="w-3 h-3 ml-2 text-purple-500" />
                        </TabsTrigger>
                    </TabsList>
                </div>

                <TabsContent value="editor" className="flex-1 overflow-hidden p-0 m-0 data-[state=active]:flex flex-col">
                    <ScrollArea className="flex-1">
                        <div className="p-4 space-y-6">
                            <ResumeScore data={data} />

                            <Accordion type="single" collapsible defaultValue="contact" className="w-full">
                                {/* Contact Info */}
                                <AccordionItem value="contact">
                                    <AccordionTrigger>Contact Information</AccordionTrigger>
                                    <AccordionContent>
                                        <div className="grid gap-3 pt-2">
                                            <div className="grid gap-1">
                                                <Label>Full Name</Label>
                                                <Input value={data.contact.name} onChange={e => updateContact('name', e.target.value)} />
                                            </div>
                                            <div className="grid grid-cols-2 gap-3">
                                                <div className="grid gap-1">
                                                    <Label>Email</Label>
                                                    <Input value={data.contact.email} onChange={e => updateContact('email', e.target.value)} />
                                                </div>
                                                <div className="grid gap-1">
                                                    <Label>Phone</Label>
                                                    <Input value={data.contact.phone} onChange={e => updateContact('phone', e.target.value)} />
                                                </div>
                                            </div>
                                            <div className="grid gap-1">
                                                <Label>Location</Label>
                                                <Input value={data.contact.location} onChange={e => updateContact('location', e.target.value)} />
                                            </div>
                                            <div className="grid gap-1">
                                                <Label>LinkedIn</Label>
                                                <Input value={data.contact.linkedin} onChange={e => updateContact('linkedin', e.target.value)} />
                                            </div>
                                            <div className="grid gap-1">
                                                <Label>Website / Portfolio</Label>
                                                <Input value={data.contact.website || ''} onChange={e => updateContact('website', e.target.value)} />
                                            </div>
                                        </div>
                                    </AccordionContent>
                                </AccordionItem>

                                {/* Summary */}
                                <AccordionItem value="summary">
                                    <AccordionTrigger onClick={() => onSectionChange('summary')}>Professional Summary</AccordionTrigger>
                                    <AccordionContent>
                                        <div className="pt-2">
                                            <div className="flex justify-between mb-2">
                                                <div className="flex gap-1">
                                                    <Button variant="ghost" size="sm" onClick={() => insertMarkdown('**', true)} title="Bold"><Bold className="w-3 h-3" /></Button>
                                                    <Button variant="ghost" size="sm" onClick={() => insertMarkdown('*', true)} title="Italic"><Italic className="w-3 h-3" /></Button>
                                                </div>
                                                <Button variant="outline" size="sm" onClick={() => { onSectionChange('summary'); setActiveTab('ai'); }} className="text-purple-500 border-purple-200 hover:bg-purple-50">
                                                    <Wand2 className="w-3 h-3 mr-2" /> Enhance with AI
                                                </Button>
                                            </div>
                                            <Textarea
                                                value={data.summary}
                                                onChange={e => onChange({ ...data, summary: e.target.value })}
                                                className="min-h-[150px]"
                                                placeholder="Briefly describe your professional background..."
                                            />
                                        </div>
                                    </AccordionContent>
                                </AccordionItem>

                                {/* Experience */}
                                <AccordionItem value="experience">
                                    <AccordionTrigger>Experience</AccordionTrigger>
                                    <AccordionContent>
                                        <div className="space-y-4 pt-2">
                                            <Reorder.Group axis="y" values={data.experience} onReorder={(newExp) => onChange({ ...data, experience: newExp })}>
                                                {data.experience.map((exp, i) => (
                                                    <Reorder.Item key={exp.id} value={exp}>
                                                        <Card className="bg-muted/30 relative group mb-4">
                                                            <div className="absolute left-2 top-1/2 -translate-y-1/2 cursor-grab active:cursor-grabbing opacity-50 hover:opacity-100">
                                                                <GripVertical className="w-4 h-4" />
                                                            </div>
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity text-red-500 hover:text-red-600 hover:bg-red-50"
                                                                onClick={() => {
                                                                    const newExp = data.experience.filter((_, idx) => idx !== i);
                                                                    onChange({ ...data, experience: newExp });
                                                                }}
                                                            >
                                                                <Trash2 className="w-4 h-4" />
                                                            </Button>
                                                            <CardContent className="p-4 pl-8 space-y-3">
                                                                <div className="grid gap-2">
                                                                    <Input
                                                                        value={exp.role}
                                                                        onChange={e => {
                                                                            const newExp = [...data.experience];
                                                                            newExp[i].role = e.target.value;
                                                                            onChange({ ...data, experience: newExp });
                                                                        }}
                                                                        placeholder="Role"
                                                                        className="font-medium"
                                                                    />
                                                                    <Input
                                                                        value={exp.company}
                                                                        onChange={e => {
                                                                            const newExp = [...data.experience];
                                                                            newExp[i].company = e.target.value;
                                                                            onChange({ ...data, experience: newExp });
                                                                        }}
                                                                        placeholder="Company"
                                                                    />
                                                                    <div className="grid grid-cols-2 gap-2">
                                                                        <Input
                                                                            value={exp.duration}
                                                                            onChange={e => {
                                                                                const newExp = [...data.experience];
                                                                                newExp[i].duration = e.target.value;
                                                                                onChange({ ...data, experience: newExp });
                                                                            }}
                                                                            placeholder="Duration"
                                                                        />
                                                                        <Input
                                                                            value={exp.location}
                                                                            onChange={e => {
                                                                                const newExp = [...data.experience];
                                                                                newExp[i].location = e.target.value;
                                                                                onChange({ ...data, experience: newExp });
                                                                            }}
                                                                            placeholder="Location"
                                                                        />
                                                                    </div>
                                                                </div>
                                                                <div className="pt-2">
                                                                    <div className="flex justify-between items-center mb-2">
                                                                        <div className="flex gap-1">
                                                                            <Button variant="ghost" size="sm" onClick={() => insertMarkdown('**', true)}><Bold className="w-3 h-3" /></Button>
                                                                            <Button variant="ghost" size="sm" onClick={() => insertMarkdown('*', true)}><Italic className="w-3 h-3" /></Button>
                                                                        </div>
                                                                        <Button variant="ghost" size="sm" onClick={() => { onSectionChange(`experience-${i}`); setActiveTab('ai'); }} className="h-6 text-xs text-purple-500">
                                                                            <Wand2 className="w-3 h-3 mr-1" /> Enhance
                                                                        </Button>
                                                                    </div>
                                                                    <Textarea
                                                                        value={exp.description.join('\n')}
                                                                        onChange={e => {
                                                                            const newExp = [...data.experience];
                                                                            newExp[i].description = e.target.value.split('\n');
                                                                            onChange({ ...data, experience: newExp });
                                                                        }}
                                                                        className="min-h-[100px] text-sm"
                                                                        onFocus={() => onSectionChange(`experience-${i}`)}
                                                                    />
                                                                </div>
                                                            </CardContent>
                                                        </Card>
                                                    </Reorder.Item>
                                                ))}
                                            </Reorder.Group>
                                            <Button
                                                variant="outline"
                                                className="w-full border-dashed"
                                                onClick={() => onChange({
                                                    ...data,
                                                    experience: [...data.experience, { id: Date.now().toString(), role: '', company: '', duration: '', location: '', description: [] }]
                                                })}
                                            >
                                                <Plus className="w-4 h-4 mr-2" /> Add Experience
                                            </Button>
                                        </div>
                                    </AccordionContent>
                                </AccordionItem>

                                {/* Projects */}
                                <AccordionItem value="projects">
                                    <AccordionTrigger>Projects</AccordionTrigger>
                                    <AccordionContent>
                                        <div className="space-y-4 pt-2">
                                            <Reorder.Group axis="y" values={data.projects} onReorder={(newProjs) => onChange({ ...data, projects: newProjs })}>
                                                {data.projects.map((proj, i) => (
                                                    <Reorder.Item key={proj.id} value={proj}>
                                                        <Card className="bg-muted/30 relative group mb-4">
                                                            <div className="absolute left-2 top-1/2 -translate-y-1/2 cursor-grab active:cursor-grabbing opacity-50 hover:opacity-100">
                                                                <GripVertical className="w-4 h-4" />
                                                            </div>
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity text-red-500 hover:text-red-600 hover:bg-red-50"
                                                                onClick={() => {
                                                                    const newProjs = data.projects.filter((_, idx) => idx !== i);
                                                                    onChange({ ...data, projects: newProjs });
                                                                }}
                                                            >
                                                                <Trash2 className="w-4 h-4" />
                                                            </Button>
                                                            <CardContent className="p-4 pl-8 space-y-3">
                                                                <Input
                                                                    value={proj.name}
                                                                    onChange={e => {
                                                                        const newProjs = [...data.projects];
                                                                        newProjs[i].name = e.target.value;
                                                                        onChange({ ...data, projects: newProjs });
                                                                    }}
                                                                    placeholder="Project Name"
                                                                    className="font-medium"
                                                                />
                                                                <Input
                                                                    value={proj.link || ''}
                                                                    onChange={e => {
                                                                        const newProjs = [...data.projects];
                                                                        newProjs[i].link = e.target.value;
                                                                        onChange({ ...data, projects: newProjs });
                                                                    }}
                                                                    placeholder="Project Link (Optional)"
                                                                />
                                                                <div className="pt-2">
                                                                    <div className="flex justify-between items-center mb-2">
                                                                        <div className="flex gap-1">
                                                                            <Button variant="ghost" size="sm" onClick={() => insertMarkdown('**', true)}><Bold className="w-3 h-3" /></Button>
                                                                            <Button variant="ghost" size="sm" onClick={() => insertMarkdown('*', true)}><Italic className="w-3 h-3" /></Button>
                                                                        </div>
                                                                        <Button variant="ghost" size="sm" onClick={() => { onSectionChange(`project-${i}`); setActiveTab('ai'); }} className="h-6 text-xs text-purple-500">
                                                                            <Wand2 className="w-3 h-3 mr-1" /> Enhance
                                                                        </Button>
                                                                    </div>
                                                                    <Textarea
                                                                        value={proj.description}
                                                                        onChange={e => {
                                                                            const newProjs = [...data.projects];
                                                                            newProjs[i].description = e.target.value;
                                                                            onChange({ ...data, projects: newProjs });
                                                                        }}
                                                                        className="min-h-[80px] text-sm"
                                                                        onFocus={() => onSectionChange(`project-${i}`)}
                                                                    />
                                                                </div>
                                                                <div>
                                                                    <Label className="text-xs text-muted-foreground mb-1 block">Technologies</Label>
                                                                    <Input
                                                                        value={proj.technologies.join(', ')}
                                                                        onChange={e => {
                                                                            const newProjs = [...data.projects];
                                                                            newProjs[i].technologies = e.target.value.split(',').map(t => t.trim()).filter(Boolean);
                                                                            onChange({ ...data, projects: newProjs });
                                                                        }}
                                                                        placeholder="React, Node.js, TypeScript..."
                                                                    />
                                                                </div>
                                                            </CardContent>
                                                        </Card>
                                                    </Reorder.Item>
                                                ))}
                                            </Reorder.Group>
                                            <Button
                                                variant="outline"
                                                className="w-full border-dashed"
                                                onClick={() => onChange({
                                                    ...data,
                                                    projects: [...data.projects, { id: Date.now().toString(), name: '', description: '', technologies: [] }]
                                                })}
                                            >
                                                <Plus className="w-4 h-4 mr-2" /> Add Project
                                            </Button>
                                        </div>
                                    </AccordionContent>
                                </AccordionItem>

                                {/* Skills */}
                                <AccordionItem value="skills">
                                    <AccordionTrigger>Skills</AccordionTrigger>
                                    <AccordionContent>
                                        <div className="pt-2">
                                            <Label className="mb-2 block">All Skills (comma separated)</Label>
                                            <Textarea
                                                value={data.skills.join(', ')}
                                                onChange={e => onChange({ ...data, skills: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
                                                placeholder="JavaScript, Python, Leadership, Project Management..."
                                                className="min-h-[100px]"
                                            />
                                        </div>
                                    </AccordionContent>
                                </AccordionItem>

                                {/* Education */}
                                <AccordionItem value="education">
                                    <AccordionTrigger>Education</AccordionTrigger>
                                    <AccordionContent>
                                        <div className="space-y-4 pt-2">
                                            {data.education.map((edu, i) => (
                                                <Card key={i} className="bg-muted/30 relative group">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity text-red-500 hover:text-red-600 hover:bg-red-50"
                                                        onClick={() => {
                                                            const newEdu = data.education.filter((_, idx) => idx !== i);
                                                            onChange({ ...data, education: newEdu });
                                                        }}
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </Button>
                                                    <CardContent className="p-4 space-y-3">
                                                        <Input
                                                            value={edu.school}
                                                            onChange={e => {
                                                                const newEdu = [...data.education];
                                                                newEdu[i].school = e.target.value;
                                                                onChange({ ...data, education: newEdu });
                                                            }}
                                                            placeholder="School / University"
                                                            className="font-medium"
                                                        />
                                                        <Input
                                                            value={edu.degree}
                                                            onChange={e => {
                                                                const newEdu = [...data.education];
                                                                newEdu[i].degree = e.target.value;
                                                                onChange({ ...data, education: newEdu });
                                                            }}
                                                            placeholder="Degree"
                                                        />
                                                        <div className="grid grid-cols-2 gap-2">
                                                            <Input
                                                                value={edu.year}
                                                                onChange={e => {
                                                                    const newEdu = [...data.education];
                                                                    newEdu[i].year = e.target.value;
                                                                    onChange({ ...data, education: newEdu });
                                                                }}
                                                                placeholder="Year"
                                                            />
                                                            <Input
                                                                value={edu.gpa || ''}
                                                                onChange={e => {
                                                                    const newEdu = [...data.education];
                                                                    newEdu[i].gpa = e.target.value;
                                                                    onChange({ ...data, education: newEdu });
                                                                }}
                                                                placeholder="GPA (Optional)"
                                                            />
                                                        </div>
                                                    </CardContent>
                                                </Card>
                                            ))}
                                            <Button
                                                variant="outline"
                                                className="w-full border-dashed"
                                                onClick={() => onChange({
                                                    ...data,
                                                    education: [...data.education, { id: Date.now().toString(), school: '', degree: '', year: '' }]
                                                })}
                                            >
                                                <Plus className="w-4 h-4 mr-2" /> Add Education
                                            </Button>
                                        </div>
                                    </AccordionContent>
                                </AccordionItem>
                            </Accordion>
                        </div>
                    </ScrollArea>
                </TabsContent>

                <TabsContent value="ai" className="flex-1 flex flex-col p-4 space-y-4 m-0 bg-purple-50/10">
                    <div className="bg-card border border-border/10 rounded-xl p-4 shadow-sm">
                        <h3 className="font-semibold flex items-center gap-2 mb-2 text-purple-600">
                            <Sparkles className="w-4 h-4" />
                            AI Command Center
                        </h3>
                        <p className="text-sm text-muted-foreground mb-4">
                            {activeSection ? (
                                <span>Enhancing: <span className="font-medium text-foreground">{activeSection}</span></span>
                            ) : (
                                "Select a section in the editor or preview to enhance."
                            )}
                        </p>

                        <div className="space-y-3">
                            <div className="space-y-1">
                                <Label>Target Role (Optional)</Label>
                                <Input
                                    placeholder="e.g. Senior Frontend Engineer"
                                    value={targetRole}
                                    onChange={e => setTargetRole(e.target.value)}
                                    className="bg-background"
                                />
                            </div>
                            <div className="space-y-1">
                                <Label>Your Instruction</Label>
                                <Textarea
                                    placeholder="e.g. Make this summary more punchy and focus on leadership."
                                    value={aiPrompt}
                                    onChange={e => setAiPrompt(e.target.value)}
                                    className="min-h-[100px] bg-background"
                                />
                            </div>
                            <Button
                                className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white"
                                onClick={handleEnhance}
                                disabled={isEnhancing || !aiPrompt || !activeSection}
                            >
                                {isEnhancing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Wand2 className="w-4 h-4 mr-2" />}
                                Enhance Selected Section
                            </Button>
                        </div>
                    </div>

                    <div className="flex-1 overflow-auto">
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-2">
                            <Lightbulb className="w-3 h-3" /> Smart Suggestions
                        </h4>
                        <div className="grid gap-2">
                            {suggestions.map((s, i) => (
                                <button
                                    key={i}
                                    className="text-left p-3 rounded-lg bg-card border border-border/10 hover:border-purple-500/30 hover:bg-purple-50/50 transition-all group"
                                    onClick={() => setAiPrompt(s.prompt)}
                                >
                                    <div className="font-medium text-sm text-foreground group-hover:text-purple-600 transition-colors">{s.label}</div>
                                    <div className="text-xs text-muted-foreground mt-1 line-clamp-2">{s.prompt}</div>
                                </button>
                            ))}
                        </div>
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );
};

