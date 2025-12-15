import React, { useRef } from 'react';
import { ResumeData } from './types';
import { ModernTemplate, MinimalTemplate } from './ResumeTemplates';
import { Button } from '@/components/ui/button';
import { Download, ZoomIn, ZoomOut } from 'lucide-react';
import html2pdf from 'html2pdf.js';

interface ResumePreviewProps {
    data: ResumeData;
    activeSection: string;
    onSectionClick: (section: string) => void;
    templateId: string;
}

export const ResumePreview: React.FC<ResumePreviewProps> = ({ data, activeSection, onSectionClick, templateId }) => {
    const previewRef = useRef<HTMLDivElement>(null);
    const [zoom, setZoom] = React.useState(1);

    const handleDownloadPDF = () => {
        if (!previewRef.current) return;
        const opt = {
            margin: 0,
            filename: `${data.contact.name.replace(' ', '_')}_Resume.pdf`,
            image: { type: 'jpeg' as const, quality: 0.98 },
            html2canvas: { scale: 2, useCORS: true },
            jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' }
        };
        html2pdf().set(opt).from(previewRef.current).save();
    };

    const handleDownloadDocx = () => {
        if (!previewRef.current) return;

        const header = "<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'><title>Export HTML to Word Document with JavaScript</title></head><body>";
        const footer = "</body></html>";
        const sourceHTML = header + previewRef.current.innerHTML + footer;

        const source = 'data:application/vnd.ms-word;charset=utf-8,' + encodeURIComponent(sourceHTML);
        const fileDownload = document.createElement("a");
        document.body.appendChild(fileDownload);
        fileDownload.href = source;
        fileDownload.download = `${data.contact.name.replace(' ', '_')}_Resume.doc`;
        fileDownload.click();
        document.body.removeChild(fileDownload);
    };

    return (
        <div className="flex flex-col h-full bg-slate-100 dark:bg-slate-900/50">
            {/* Toolbar */}
            <div className="flex items-center justify-between px-4 py-2 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm" onClick={() => setZoom(z => Math.max(0.5, z - 0.1))}>
                        <ZoomOut className="w-4 h-4" />
                    </Button>
                    <span className="text-xs font-medium w-12 text-center">{Math.round(zoom * 100)}%</span>
                    <Button variant="ghost" size="sm" onClick={() => setZoom(z => Math.min(2, z + 0.1))}>
                        <ZoomIn className="w-4 h-4" />
                    </Button>
                </div>
                <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={handleDownloadDocx}>
                        <Download className="w-4 h-4 mr-2" />
                        Word
                    </Button>
                    <Button size="sm" onClick={handleDownloadPDF} className="bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700">
                        <Download className="w-4 h-4 mr-2" />
                        PDF
                    </Button>
                </div>
            </div>

            {/* Preview Area */}
            <div className="flex-1 overflow-auto p-8 flex justify-center bg-slate-100 dark:bg-black/20">
                <div
                    style={{
                        transform: `scale(${zoom})`,
                        transformOrigin: 'top center',
                        transition: 'transform 0.2s ease-in-out'
                    }}
                >
                    <div
                        ref={previewRef}
                        className="w-[210mm] min-h-[297mm] bg-white text-slate-900 shadow-2xl p-[15mm] text-sm origin-top"
                        style={{ fontFamily: 'Inter, sans-serif' }}
                    >
                        {templateId === 'modern' ? (
                            <ModernTemplate data={data} />
                        ) : (
                            <MinimalTemplate data={data} />
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
