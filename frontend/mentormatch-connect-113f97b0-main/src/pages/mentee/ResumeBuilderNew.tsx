// pages/mentee/ResumeBuilderNew.tsx
import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Download, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EditorPanel } from '@/components/ResumeBuilder/EditorPanel';
import { PreviewPanel } from '@/components/ResumeBuilder/PreviewPanel';
import { ResumeData } from '@/types/resumeBuilder';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export default function ResumeBuilderNew() {
  const [resumeData, setResumeData] = useState<ResumeData>({
    contact: {
      fullName: '',
      email: '',
      phone: '',
      location: '',
      linkedIn: '',
      gitHub: '',
      portfolio: ''
    },
    academics: {
      degree: '',
      college: '',
      year: '',
      score: '',
      highlights: []
    },
    experience: [],
    projects: [],
    codingProfiles: [],
    achievements: [],
    customSections: []
  });

  const [resumeText, setResumeText] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [targetRole, setTargetRole] = useState('Software Engineer');

  const handleGenerateResume = async () => {
    try {
      setIsGenerating(true);
      const response = await api.generateResume(resumeData);
      setResumeText(response.resumeText);
      toast.success('Resume generated successfully! You can continue editing.');
    } catch (error) {
      toast.error('Failed to generate resume');
      console.error(error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleEnhanceField = async (fieldText: string): Promise<string> => {
    try {
      const response = await api.enhanceField(fieldText, targetRole);
      return response.enhancedText;
    } catch (error) {
      toast.error('Failed to enhance field');
      console.error(error);
      return fieldText;
    }
  };

  // Clear AI-generated text when user edits (to show live preview instead)
  const handleResumeDataChange = (newData: ResumeData) => {
    setResumeData(newData);
    // Clear AI text so live preview shows instead
    if (resumeText) {
      setResumeText('');
    }
  };

  // Check if there's enough content to export
  const hasContent = resumeData.contact.fullName || resumeData.academics.degree ||
    resumeData.experience.length > 0 || resumeData.projects.length > 0;

  const [isExporting, setIsExporting] = useState(false);

  const handleExportPDF = async () => {
    setIsExporting(true);
    toast.info('Generating PDF...');

    try {
      // Create a temporary container with the resume HTML
      const container = document.createElement('div');
      container.innerHTML = buildResumeHTML(resumeData);
      container.style.position = 'absolute';
      container.style.left = '-9999px';
      container.style.width = '210mm'; // A4 width
      document.body.appendChild(container);

      // Wait for styles to apply
      await new Promise(resolve => setTimeout(resolve, 100));

      // Capture as canvas
      const canvas = await html2canvas(container, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });

      // Create PDF
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);

      // Auto-download
      const fileName = resumeData.contact.fullName
        ? `${resumeData.contact.fullName.replace(/\s+/g, '_')}_Resume.pdf`
        : 'Resume.pdf';
      pdf.save(fileName);

      // Cleanup
      document.body.removeChild(container);
      toast.success('PDF downloaded successfully!');
    } catch (error) {
      console.error('PDF export error:', error);
      toast.error('Failed to export PDF');
    } finally {
      setIsExporting(false);
    }
  };

  // Generate HTML matching the live preview format
  const buildResumeHTML = (data: ResumeData): string => {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <title>${data.contact.fullName || 'Resume'}</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { 
              font-family: 'Arial', sans-serif; 
              padding: 15mm 20mm;
              background: white; 
              color: black;
              font-size: 11pt;
              line-height: 1.4;
            }
            .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 15px; }
            .name { font-size: 22pt; font-weight: bold; text-transform: uppercase; letter-spacing: 2px; }
            .contact-row { font-size: 9pt; margin-top: 5px; color: #333; }
            .links-row { font-size: 9pt; margin-top: 3px; color: #0066cc; }
            .section { margin-bottom: 12px; }
            .section-title { 
              font-size: 11pt; 
              font-weight: bold; 
              text-transform: uppercase; 
              border-bottom: 1px solid #999; 
              padding-bottom: 2px; 
              margin-bottom: 8px;
            }
            .item { margin-bottom: 8px; }
            .item-header { display: flex; justify-content: space-between; }
            .item-title { font-weight: bold; }
            .item-subtitle { color: #555; }
            .item-right { text-align: right; color: #555; font-size: 10pt; }
            ul { margin-left: 20px; margin-top: 4px; }
            li { margin-bottom: 2px; }
            @media print {
              body { padding: 0; }
            }
          </style>
        </head>
        <body>
          ${data.contact.fullName ? `
          <div class="header">
            <div class="name">${data.contact.fullName}</div>
            <div class="contact-row">
              ${[data.contact.email, data.contact.phone, data.contact.location].filter(Boolean).join(' | ')}
            </div>
            <div class="links-row">
              ${[
          data.contact.linkedIn ? `LinkedIn: ${data.contact.linkedIn}` : '',
          data.contact.gitHub ? `GitHub: ${data.contact.gitHub}` : '',
          data.contact.portfolio ? `Portfolio: ${data.contact.portfolio}` : ''
        ].filter(Boolean).join(' | ')}
            </div>
          </div>
          ` : ''}

          ${data.academics.degree || data.academics.college ? `
          <div class="section">
            <div class="section-title">ACADEMICS</div>
            <div class="item">
              <div class="item-header">
                <div>
                  <div class="item-title">${data.academics.degree}</div>
                  <div class="item-subtitle">${data.academics.college}</div>
                </div>
                <div class="item-right">
                  ${data.academics.year ? `<div>${data.academics.year}</div>` : ''}
                  ${data.academics.score ? `<div>${data.academics.score}</div>` : ''}
                </div>
              </div>
            </div>
          </div>
          ` : ''}

          ${data.experience.length > 0 ? `
          <div class="section">
            <div class="section-title">EXPERIENCE</div>
            ${data.experience.map(exp => `
              <div class="item">
                <div class="item-header">
                  <div class="item-title">${exp.role}${exp.company ? ` — ${exp.company}` : ''}</div>
                  <div class="item-right">${exp.duration}</div>
                </div>
                ${exp.bullets.filter(b => b.trim()).length > 0 ? `
                <ul>
                  ${exp.bullets.filter(b => b.trim()).map(b => `<li>${b}</li>`).join('')}
                </ul>
                ` : ''}
              </div>
            `).join('')}
          </div>
          ` : ''}

          ${data.projects.length > 0 ? `
          <div class="section">
            <div class="section-title">PROJECTS</div>
            ${data.projects.map(proj => `
              <div class="item">
                <div class="item-title">
                  ${proj.name}
                  ${proj.tech.length > 0 ? `<span class="item-subtitle" style="font-weight:normal"> | Tech: ${proj.tech.join(', ')}</span>` : ''}
                </div>
                ${proj.bullets.filter(b => b.trim()).length > 0 ? `
                <ul>
                  ${proj.bullets.filter(b => b.trim()).map(b => `<li>${b}</li>`).join('')}
                </ul>
                ` : ''}
              </div>
            `).join('')}
          </div>
          ` : ''}

          ${data.codingProfiles.filter(cp => cp.platform || cp.username).length > 0 ? `
          <div class="section">
            <div class="section-title">CODING PROFILES</div>
            <ul>
              ${data.codingProfiles.filter(cp => cp.platform || cp.username).map(cp => `
                <li><strong>${cp.platform}</strong>${cp.username ? `: ${cp.username}` : ''}${cp.stat ? ` — ${cp.stat}` : ''}</li>
              `).join('')}
            </ul>
          </div>
          ` : ''}

          ${data.achievements.filter(a => a.trim()).length > 0 ? `
          <div class="section">
            <div class="section-title">ACHIEVEMENTS</div>
            <ul>
              ${data.achievements.filter(a => a.trim()).map(a => `<li>${a}</li>`).join('')}
            </ul>
          </div>
          ` : ''}
        </body>
      </html>
    `;
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button asChild variant="ghost" size="sm">
                <Link to="/mentee/ai-mentor">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back
                </Link>
              </Button>
              <div>
                <h1 className="text-2xl font-bold">AI Resume Builder</h1>
                <p className="text-sm text-muted-foreground">Create your perfect resume with AI assistance</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                onClick={handleGenerateResume}
                disabled={isGenerating}
                className="bg-primary"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  'Generate Resume'
                )}
              </Button>
              <Button
                onClick={handleExportPDF}
                disabled={!hasContent || isExporting}
                variant="outline"
              >
                {isExporting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Exporting...
                  </>
                ) : (
                  <>
                    <Download className="mr-2 h-4 w-4" />
                    Export PDF
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Two-Panel Layout */}
      <div className="container mx-auto px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" style={{ height: 'calc(100vh - 140px)' }}>
          {/* Left Panel - Editor */}
          <div className="overflow-y-auto border rounded-lg bg-card p-6" style={{ maxHeight: 'calc(100vh - 160px)' }}>
            <EditorPanel
              resumeData={resumeData}
              setResumeData={handleResumeDataChange}
              onEnhanceField={handleEnhanceField}
              targetRole={targetRole}
              setTargetRole={setTargetRole}
            />
          </div>

          {/* Right Panel - Preview (Scrollable) */}
          <div className="overflow-y-auto border rounded-lg bg-white p-8 text-black" style={{ maxHeight: 'calc(100vh - 160px)' }}>
            <PreviewPanel resumeData={resumeData} resumeText={resumeText} />
          </div>
        </div>
      </div>
    </div>
  );
}
