// pages/mentee/ResumeBuilderNew.tsx
import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Download, Loader2, Eye, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EditorPanel } from '@/components/ResumeBuilder/EditorPanel';
import { PreviewPanel } from '@/components/ResumeBuilder/PreviewPanel';
import { ResumeData } from '@/types/resumeBuilder';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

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

  const handleFillField = async (fieldText: string): Promise<string> => {
    try {
      const response = await api.fillField(fieldText, targetRole);
      return response.enhancedText;
    } catch (error) {
      toast.error('Failed to fill field');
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
  const [showPreview, setShowPreview] = useState(false);
  const previewContainerRef = useRef<HTMLDivElement>(null);

  // Open preview modal
  const handleOpenPreview = () => {
    setShowPreview(true);
  };

  // Download PDF from preview
  const handleExportPDF = async () => {
    setIsExporting(true);
    toast.info('Generating PDF...');

    try {
      // Create a temporary container with the resume HTML
      const container = document.createElement('div');
      container.innerHTML = buildResumeHTML(resumeData);
      container.style.position = 'absolute';
      container.style.left = '-9999px';
      container.style.width = '794px'; // A4 width in pixels at 96 DPI (210mm)
      container.style.padding = '0';
      container.style.margin = '0';
      document.body.appendChild(container);

      // Wait for styles to apply
      await new Promise(resolve => setTimeout(resolve, 200));

      // Capture as canvas with higher quality
      const canvas = await html2canvas(container, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        windowWidth: 794,
        windowHeight: container.scrollHeight
      });

      // Create PDF with proper multi-page support
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfPageHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = pdfWidth;
      const imgHeight = (canvas.height * pdfWidth) / canvas.width;

      let heightLeft = imgHeight;
      let position = 0;

      // Add first page
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pdfPageHeight;

      // Add additional pages if content is longer than one page
      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pdfPageHeight;
      }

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

  // Generate HTML matching the live preview format EXACTLY
  const buildResumeHTML = (data: ResumeData): string => {
    // Helper to check if experience entries have actual content
    const hasExperienceContent = data.experience.some(exp =>
      exp.role?.trim() || exp.company?.trim() || exp.bullets.some(b => b.trim())
    );

    // Helper to check if projects have actual content
    const hasProjectContent = data.projects.some(proj =>
      proj.name?.trim() || proj.bullets.some(b => b.trim())
    );

    // Helper to check if coding profiles have content
    const hasCodingProfiles = data.codingProfiles.some(cp =>
      cp.platform?.trim() && cp.username?.trim()
    );

    // Helper to check if achievements have content
    const hasAchievements = data.achievements.some(a => a.trim());

    // Helper to check academics
    const hasAcademics = data.academics.degree?.trim() || data.academics.college?.trim();

    // Helper to check custom sections
    const hasCustomSections = data.customSections?.some(s => s.title?.trim() && s.items.some(i => i.trim()));

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <title>${data.contact.fullName || 'Resume'}</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { 
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
              padding: 32px;
              background: white; 
              color: #000;
              font-size: 14px;
              line-height: 1.5;
            }
            .container {
              max-width: 100%;
            }
            .space-y-4 > * + * {
              margin-top: 16px;
            }
            
            /* Header Styles - matches PreviewPanel exactly */
            .header { 
              text-align: center; 
              border-bottom: 1px solid #000; 
              padding-bottom: 16px; 
            }
            .name { 
              font-size: 24px; 
              font-weight: 700; 
              text-transform: uppercase; 
              letter-spacing: 0.05em;
              margin-bottom: 8px;
            }
            .contact-row { 
              font-size: 12px;
              display: flex;
              justify-content: center;
              flex-wrap: wrap;
              gap: 8px;
            }
            .links-row { 
              font-size: 12px; 
              margin-top: 4px; 
              color: #2563eb;
              display: flex;
              justify-content: center;
              flex-wrap: wrap;
              gap: 8px;
            }
            
            /* Section Styles - matches PreviewPanel exactly */
            .section-title { 
              font-size: 14px; 
              font-weight: 700; 
              text-transform: uppercase; 
              border-bottom: 1px solid #d1d5db; 
              padding-bottom: 4px; 
              margin-bottom: 8px;
            }
            
            /* Item Styles */
            .item { 
              margin-bottom: 12px; 
            }
            .item-header { 
              display: flex; 
              justify-content: space-between;
            }
            .item-title { 
              font-weight: 600;
            }
            .item-subtitle {
              color: #4b5563;
            }
            .item-right { 
              color: #4b5563;
            }
            
            /* List Styles - matches list-disc list-inside ml-2 */
            ul { 
              list-style-type: disc;
              list-style-position: inside;
              margin-left: 8px;
              margin-top: 4px;
            }
            li { 
              color: #374151;
            }
          </style>
        </head>
        <body>
          <div class="container space-y-4">
            ${data.contact.fullName ? `
            <div class="header">
              <div class="name">${data.contact.fullName}</div>
              <div class="contact-row">
                ${data.contact.email ? `<span>${data.contact.email}</span>` : ''}
                ${data.contact.email && data.contact.phone ? `<span>|</span>` : ''}
                ${data.contact.phone ? `<span>${data.contact.phone}</span>` : ''}
                ${data.contact.phone && data.contact.location ? `<span>|</span>` : ''}
                ${data.contact.location ? `<span>${data.contact.location}</span>` : ''}
              </div>
              ${(data.contact.linkedIn || data.contact.gitHub || data.contact.portfolio) ? `
              <div class="links-row">
                ${data.contact.linkedIn ? `<span>LinkedIn: ${data.contact.linkedIn}</span>` : ''}
                ${data.contact.gitHub ? `<span>| GitHub: ${data.contact.gitHub}</span>` : ''}
                ${data.contact.portfolio ? `<span>| Portfolio: ${data.contact.portfolio}</span>` : ''}
              </div>
              ` : ''}
            </div>
            ` : ''}

            ${hasAcademics ? `
            <div>
              <div class="section-title">ACADEMICS</div>
              <div class="item-header">
                <div>
                  ${data.academics.degree ? `<div class="item-title">${data.academics.degree}</div>` : ''}
                  ${data.academics.college ? `<div>${data.academics.college}</div>` : ''}
                </div>
                <div class="item-right">
                  ${data.academics.year ? `<div>${data.academics.year}</div>` : ''}
                  ${data.academics.score ? `<div>${data.academics.score}</div>` : ''}
                </div>
              </div>
            </div>
            ` : ''}

            ${hasExperienceContent ? `
            <div>
              <div class="section-title">EXPERIENCE</div>
              ${data.experience.filter(exp => exp.role?.trim() || exp.company?.trim()).map(exp => `
                <div class="item">
                  <div class="item-header">
                    <div class="item-title">${exp.role || ''}${exp.company ? ` — ${exp.company}` : ''}</div>
                    <div class="item-right">${exp.duration || ''}</div>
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

            ${hasProjectContent ? `
            <div>
              <div class="section-title">PROJECTS</div>
              ${data.projects.filter(proj => proj.name?.trim() || proj.bullets.some(b => b.trim())).map(proj => `
                <div class="item">
                  <div class="item-header">
                    <div class="item-title">
                      ${proj.name || ''}
                      ${proj.tech.filter(t => t.trim()).length > 0 ? `<span class="item-subtitle"> | Tech: ${proj.tech.filter(t => t.trim()).join(', ')}</span>` : ''}
                    </div>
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

            ${hasCodingProfiles ? `
            <div>
              <div class="section-title">CODING PROFILES</div>
              <ul>
                ${data.codingProfiles.filter(cp => cp.platform?.trim() && cp.username?.trim()).map(cp => `
                  <li><span class="item-title">${cp.platform}</span>${cp.username ? `: ${cp.username}` : ''}${cp.stat ? ` — ${cp.stat}` : ''}</li>
                `).join('')}
              </ul>
            </div>
            ` : ''}

            ${hasAchievements ? `
            <div>
              <div class="section-title">ACHIEVEMENTS</div>
              <ul>
                ${data.achievements.filter(a => a.trim()).map(a => `<li>${a}</li>`).join('')}
              </ul>
            </div>
            ` : ''}

            ${hasCustomSections ? data.customSections.filter(s => s.title?.trim() && s.items.some(i => i.trim())).map(section => `
            <div>
              <div class="section-title">${section.title.toUpperCase()}</div>
              <ul>
                ${section.items.filter(i => i.trim()).map(item => `<li>${item}</li>`).join('')}
              </ul>
            </div>
            `).join('') : ''}
          </div>
        </body>
      </html>
    `;
  };

  // State for enhanced field animation
  const [enhancedFieldId, setEnhancedFieldId] = useState<string | null>(null);

  // Clear enhanced field animation after delay
  useEffect(() => {
    if (enhancedFieldId) {
      const timer = setTimeout(() => {
        setEnhancedFieldId(null);
      }, 3000); // 3 seconds for the crazy animation
      return () => clearTimeout(timer);
    }
  }, [enhancedFieldId]);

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
                onClick={handleOpenPreview}
                disabled={!hasContent}
                variant="outline"
              >
                <Eye className="mr-2 h-4 w-4" />
                Preview & Export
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
              onFillField={handleFillField}
              targetRole={targetRole}
              setTargetRole={setTargetRole}
              enhancedFieldId={enhancedFieldId}
              setEnhancedFieldId={setEnhancedFieldId}
            />
          </div>

          {/* Right Panel - Preview (Scrollable) */}
          <div className="overflow-y-auto border rounded-lg bg-white p-8 text-black" style={{ maxHeight: 'calc(100vh - 160px)' }}>
            <PreviewPanel
              resumeData={resumeData}
              resumeText={resumeText}
              enhancedFieldId={enhancedFieldId}
            />
          </div>
        </div>
      </div>

      {/* PDF Preview Modal */}
      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader className="flex-shrink-0">
            <DialogTitle className="flex items-center justify-between">
              <span>Resume Preview</span>
            </DialogTitle>
          </DialogHeader>

          <div className="flex-1 overflow-auto bg-slate-100 rounded-lg p-4">
            <div
              ref={previewContainerRef}
              className="bg-white shadow-lg mx-auto"
              style={{
                width: '210mm',
                minHeight: '297mm',
                transform: 'scale(0.6)',
                transformOrigin: 'top center',
                marginBottom: '-40%'
              }}
              dangerouslySetInnerHTML={{ __html: buildResumeHTML(resumeData) }}
            />
          </div>

          <div className="flex-shrink-0 flex justify-end gap-3 pt-4 border-t">
            <Button variant="outline" onClick={() => setShowPreview(false)}>
              <X className="mr-2 h-4 w-4" />
              Close
            </Button>
            <Button
              onClick={handleExportPDF}
              disabled={isExporting}
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700"
            >
              {isExporting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Downloading...
                </>
              ) : (
                <>
                  <Download className="mr-2 h-4 w-4" />
                  Download PDF
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
