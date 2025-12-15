import React from 'react';
import { ResumeData } from './types';
import { format } from 'date-fns';

interface TemplateProps {
    data: ResumeData;
}

// Helper to render simple markdown
const renderMarkdown = (text: string) => {
    if (!text) return null;
    // Escape HTML first to prevent XSS (basic)
    let html = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

    // Bold
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    // Italic
    html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');

    return <span dangerouslySetInnerHTML={{ __html: html }} />;
};

export const ModernTemplate: React.FC<TemplateProps> = ({ data }) => {
    return (
        <div className="p-8 max-w-[210mm] mx-auto bg-white text-slate-800 min-h-[297mm] shadow-sm" id="resume-preview-content">
            {/* Header */}
            <header className="border-b-2 border-slate-800 pb-6 mb-6">
                <h1 className="text-4xl font-bold text-slate-900 uppercase tracking-tight mb-2">{data.contact.name}</h1>
                <div className="flex flex-wrap gap-3 text-sm text-slate-600 font-medium">
                    {data.contact.email && <span>{data.contact.email}</span>}
                    {data.contact.phone && <span>• {data.contact.phone}</span>}
                    {data.contact.location && <span>• {data.contact.location}</span>}
                    {data.contact.linkedin && <span>• {data.contact.linkedin}</span>}
                    {data.contact.website && <span>• {data.contact.website}</span>}
                </div>
            </header>

            {/* Summary */}
            {data.summary && (
                <section className="mb-6">
                    <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-2">Professional Summary</h2>
                    <p className="text-sm leading-relaxed text-slate-700">{renderMarkdown(data.summary)}</p>
                </section>
            )}

            {/* Experience */}
            {data.experience.length > 0 && (
                <section className="mb-6">
                    <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-3">Experience</h2>
                    <div className="space-y-4">
                        {data.experience.map((exp, i) => (
                            <div key={i}>
                                <div className="flex justify-between items-baseline mb-1">
                                    <h3 className="font-bold text-slate-800">{exp.role}</h3>
                                    <span className="text-sm font-medium text-slate-500">{exp.duration}</span>
                                </div>
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-sm font-semibold text-slate-700">{exp.company}</span>
                                    <span className="text-xs text-slate-500">{exp.location}</span>
                                </div>
                                <ul className="list-disc list-outside ml-4 space-y-1">
                                    {exp.description.map((desc, j) => (
                                        <li key={j} className="text-sm text-slate-700 pl-1">{renderMarkdown(desc)}</li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* Projects */}
            {data.projects.length > 0 && (
                <section className="mb-6">
                    <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-3">Projects</h2>
                    <div className="space-y-4">
                        {data.projects.map((proj, i) => (
                            <div key={i}>
                                <div className="flex justify-between items-baseline mb-1">
                                    <h3 className="font-bold text-slate-800">
                                        {proj.name}
                                        {proj.link && <a href={proj.link} className="ml-2 text-xs text-blue-600 hover:underline font-normal" target="_blank" rel="noreferrer">View Project ↗</a>}
                                    </h3>
                                </div>
                                <p className="text-sm text-slate-700 mb-1">{renderMarkdown(proj.description)}</p>
                                {proj.technologies.length > 0 && (
                                    <div className="flex flex-wrap gap-1">
                                        {proj.technologies.map((tech, j) => (
                                            <span key={j} className="text-[10px] px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded font-medium border border-slate-200">
                                                {tech}
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* Skills */}
            {data.skills.length > 0 && (
                <section className="mb-6">
                    <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-2">Skills</h2>
                    <div className="flex flex-wrap gap-2">
                        {data.skills.map((skill, i) => (
                            <span key={i} className="text-sm px-2 py-1 bg-slate-50 text-slate-700 rounded border border-slate-200 font-medium">
                                {skill}
                            </span>
                        ))}
                    </div>
                </section>
            )}

            {/* Education */}
            {data.education.length > 0 && (
                <section>
                    <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-3">Education</h2>
                    <div className="space-y-3">
                        {data.education.map((edu, i) => (
                            <div key={i} className="flex justify-between items-start">
                                <div>
                                    <h3 className="font-bold text-slate-800">{edu.school}</h3>
                                    <div className="text-sm text-slate-700">{edu.degree}</div>
                                </div>
                                <div className="text-right">
                                    <div className="text-sm font-medium text-slate-500">{edu.year}</div>
                                    {edu.gpa && <div className="text-xs text-slate-500">GPA: {edu.gpa}</div>}
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            )}
        </div>
    );
};

export const MinimalTemplate: React.FC<TemplateProps> = ({ data }) => {
    return (
        <div className="p-10 max-w-[210mm] mx-auto bg-white text-gray-900 min-h-[297mm]" id="resume-preview-content">
            <header className="mb-8">
                <h1 className="text-3xl font-light tracking-wide mb-2">{data.contact.name}</h1>
                <div className="text-sm text-gray-500 flex flex-wrap gap-x-4 gap-y-1">
                    {data.contact.email && <span>{data.contact.email}</span>}
                    {data.contact.phone && <span>{data.contact.phone}</span>}
                    {data.contact.location && <span>{data.contact.location}</span>}
                    {data.contact.linkedin && <span>{data.contact.linkedin}</span>}
                    {data.contact.website && <span>{data.contact.website}</span>}
                </div>
            </header>

            <div className="grid grid-cols-[1fr_2fr] gap-8">
                {/* Left Column */}
                <div className="space-y-8">
                    {data.education.length > 0 && (
                        <section>
                            <h2 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">Education</h2>
                            <div className="space-y-4">
                                {data.education.map((edu, i) => (
                                    <div key={i}>
                                        <div className="font-medium">{edu.school}</div>
                                        <div className="text-sm text-gray-600">{edu.degree}</div>
                                        <div className="text-xs text-gray-400 mt-1">{edu.year}</div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}

                    {data.skills.length > 0 && (
                        <section>
                            <h2 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">Skills</h2>
                            <div className="flex flex-wrap gap-2">
                                {data.skills.map((skill, i) => (
                                    <span key={i} className="text-sm text-gray-700 bg-gray-50 px-2 py-1 rounded">
                                        {skill}
                                    </span>
                                ))}
                            </div>
                        </section>
                    )}
                </div>

                {/* Right Column */}
                <div className="space-y-8">
                    {data.summary && (
                        <section>
                            <h2 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">Profile</h2>
                            <p className="text-sm leading-relaxed text-gray-700">{renderMarkdown(data.summary)}</p>
                        </section>
                    )}

                    {data.experience.length > 0 && (
                        <section>
                            <h2 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">Experience</h2>
                            <div className="space-y-6">
                                {data.experience.map((exp, i) => (
                                    <div key={i}>
                                        <div className="flex justify-between items-baseline mb-1">
                                            <h3 className="font-medium text-gray-900">{exp.role}</h3>
                                            <span className="text-xs text-gray-500">{exp.duration}</span>
                                        </div>
                                        <div className="text-sm text-gray-500 mb-2">{exp.company} • {exp.location}</div>
                                        <ul className="list-disc list-outside ml-4 space-y-1">
                                            {exp.description.map((desc, j) => (
                                                <li key={j} className="text-sm text-gray-700 pl-1">{renderMarkdown(desc)}</li>
                                            ))}
                                        </ul>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}

                    {data.projects.length > 0 && (
                        <section>
                            <h2 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">Projects</h2>
                            <div className="space-y-4">
                                {data.projects.map((proj, i) => (
                                    <div key={i}>
                                        <div className="font-medium text-gray-900 mb-1">
                                            {proj.name}
                                            {proj.link && <a href={proj.link} className="ml-2 text-xs text-gray-400 hover:text-gray-900 no-underline" target="_blank" rel="noreferrer">↗</a>}
                                        </div>
                                        <p className="text-sm text-gray-700 mb-2">{renderMarkdown(proj.description)}</p>
                                        <div className="text-xs text-gray-500">
                                            {proj.technologies.join(' • ')}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}
                </div>
            </div>
        </div>
    );
};
