import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/DashboardLayout';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import {
    ChevronLeft, Upload, Undo2, Redo2, LayoutTemplate,
    Loader2, FileText
} from 'lucide-react';
import aiMentorApi from '@/api/aiMentorApi';
import { ResumeEditor } from './resume-builder/ResumeEditor';
import { ResumePreview } from './resume-builder/ResumePreview';
import { useResumeHistory } from './resume-builder/useResumeHistory';
import { initialResumeData, ResumeData } from './resume-builder/types';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

export default function ResumeBuilder() {
    const navigate = useNavigate();
    const { toast } = useToast();
    const { state: resumeData, pushState, undo, redo, canUndo, canRedo } = useResumeHistory(initialResumeData);
    const [activeSection, setActiveSection] = useState<string>('contact');
    const [templateId, setTemplateId] = useState<string>('modern');
    const [isUploading, setIsUploading] = useState(false);

    // Handle File Upload & Parsing
    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setIsUploading(true);
            try {
                const data = await aiMentorApi.parseResumeStructured(e.target.files[0]);
                // Ensure data matches ResumeData interface (basic validation/casting)
                pushState(data as ResumeData);
                toast({ title: "Resume Parsed", description: "Your resume has been converted to editable format." });
            } catch (error) {
                console.error(error);
                toast({ title: "Error", description: "Failed to parse resume.", variant: "destructive" });
            } finally {
                setIsUploading(false);
            }
        }
    };

    return (
        <DashboardLayout>
            <div className="h-[calc(100vh-100px)] flex flex-col">
                {/* Toolbar */}
                <div className="flex items-center justify-between px-6 py-3 bg-card border-b border-border/10 shadow-sm z-10">
                    <div className="flex items-center gap-4">
                        <Button variant="ghost" size="icon" onClick={() => navigate('/mentee/ai-mentor')}>
                            <ChevronLeft className="w-5 h-5" />
                        </Button>
                        <h1 className="text-xl font-bold flex items-center gap-2">
                            <FileText className="w-5 h-5 text-primary" />
                            AI Resume Builder
                        </h1>
                        <div className="h-6 w-px bg-border/20 mx-2" />
                        <div className="flex items-center gap-1">
                            <Button variant="ghost" size="icon" onClick={undo} disabled={!canUndo} title="Undo">
                                <Undo2 className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={redo} disabled={!canRedo} title="Redo">
                                <Redo2 className="w-4 h-4" />
                            </Button>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2 mr-4">
                            <LayoutTemplate className="w-4 h-4 text-muted-foreground" />
                            <Select value={templateId} onValueChange={setTemplateId}>
                                <SelectTrigger className="w-[140px] h-8">
                                    <SelectValue placeholder="Template" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="modern">Modern</SelectItem>
                                    <SelectItem value="minimal">Minimal</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="relative">
                            <input
                                type="file"
                                id="resume-upload"
                                className="hidden"
                                accept=".pdf,.docx"
                                onChange={handleFileUpload}
                            />
                            <Button variant="outline" size="sm" onClick={() => document.getElementById('resume-upload')?.click()} disabled={isUploading}>
                                {isUploading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Upload className="w-4 h-4 mr-2" />}
                                Import Resume
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Main Split View */}
                <div className="flex-1 flex overflow-hidden">
                    {/* LEFT PANEL: Editor & AI */}
                    <div className="w-[40%] min-w-[400px] border-r border-border/10 bg-background flex flex-col z-0">
                        <ResumeEditor
                            data={resumeData}
                            onChange={pushState}
                            activeSection={activeSection}
                            onSectionChange={setActiveSection}
                        />
                    </div>

                    {/* RIGHT PANEL: Live Preview */}
                    <div className="flex-1 bg-slate-100 dark:bg-slate-900/50 overflow-hidden relative">
                        <ResumePreview
                            data={resumeData}
                            activeSection={activeSection}
                            onSectionClick={setActiveSection}
                            templateId={templateId}
                        />
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
