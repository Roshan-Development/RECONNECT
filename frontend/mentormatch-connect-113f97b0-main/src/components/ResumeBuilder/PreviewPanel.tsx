// components/ResumeBuilder/PreviewPanel.tsx
import { ResumeData } from '@/types/resumeBuilder';
import { motion } from 'framer-motion';

interface PreviewPanelProps {
    resumeData: ResumeData;
    resumeText?: string;
    enhancedFieldId?: string | null;
}

export function PreviewPanel({ resumeData, resumeText, enhancedFieldId }: PreviewPanelProps) {
    // Professional elegant animation variants
    const elegantHighlightVariants = {
        initial: {
            backgroundColor: "rgba(255, 255, 255, 0)",
            scale: 1,
            color: "#374151", // text-gray-700
            boxShadow: "0 0 0 rgba(0,0,0,0)"
        },
        animate: {
            backgroundColor: [
                "rgba(255, 255, 255, 0)",
                "rgba(147, 51, 234, 0.1)", // Subtle purple tint
                "rgba(255, 255, 255, 0)"
            ],
            color: ["#374151", "#7e22ce", "#374151"], // Gray -> Purple -> Gray
            scale: [1, 1.01, 1], // Very subtle breath
            boxShadow: [
                "0 0 0 rgba(0,0,0,0)",
                "0 4px 12px rgba(147, 51, 234, 0.1)", // Soft glow
                "0 0 0 rgba(0,0,0,0)"
            ],
            transition: {
                duration: 2
            }
        }
    };

    // If AI-generated text exists, show it
    if (resumeText) {
        return (
            <div className="font-sans">
                <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">
                    {resumeText}
                </pre>
            </div>
        );
    }

    // Check if there's any content to show
    const hasContent =
        resumeData.contact.fullName ||
        resumeData.contact.email ||
        resumeData.academics.degree ||
        resumeData.experience.length > 0 ||
        resumeData.projects.length > 0;

    if (!hasContent) {
        return (
            <div className="flex items-center justify-center h-full text-gray-400">
                <div className="text-center">
                    <p className="text-lg font-medium">Start typing to see live preview</p>
                    <p className="text-sm">Your resume will appear here as you fill in the fields</p>
                </div>
            </div>
        );
    }

    // Live preview rendering
    return (
        <div className="font-sans text-sm leading-relaxed space-y-4">
            {/* Contact & Name Section */}
            {resumeData.contact.fullName && (
                <div className="text-center border-b pb-4">
                    <h1 className="text-2xl font-bold uppercase tracking-wide">
                        {resumeData.contact.fullName}
                    </h1>
                    <div className="flex flex-wrap justify-center gap-2 mt-2 text-xs">
                        {resumeData.contact.email && <span>{resumeData.contact.email}</span>}
                        {resumeData.contact.email && resumeData.contact.phone && <span>|</span>}
                        {resumeData.contact.phone && <span>{resumeData.contact.phone}</span>}
                        {resumeData.contact.phone && resumeData.contact.location && <span>|</span>}
                        {resumeData.contact.location && <span>{resumeData.contact.location}</span>}
                    </div>
                    <div className="flex flex-wrap justify-center gap-2 mt-1 text-xs text-blue-600">
                        {resumeData.contact.linkedIn && (
                            <span>LinkedIn: {resumeData.contact.linkedIn}</span>
                        )}
                        {resumeData.contact.gitHub && (
                            <span>| GitHub: {resumeData.contact.gitHub}</span>
                        )}
                        {resumeData.contact.portfolio && (
                            <span>| Portfolio: {resumeData.contact.portfolio}</span>
                        )}
                    </div>
                </div>
            )}

            {/* Academics Section */}
            {(resumeData.academics.degree || resumeData.academics.college) && (
                <div>
                    <h2 className="text-sm font-bold uppercase border-b border-gray-300 pb-1 mb-2">
                        ACADEMICS
                    </h2>
                    <div className="flex justify-between">
                        <div>
                            <p className="font-semibold">{resumeData.academics.degree}</p>
                            <p>{resumeData.academics.college}</p>
                        </div>
                        <div className="text-right">
                            {resumeData.academics.year && <p>{resumeData.academics.year}</p>}
                            {resumeData.academics.score && <p>{resumeData.academics.score}</p>}
                        </div>
                    </div>
                </div>
            )}

            {/* Experience Section */}
            {resumeData.experience.length > 0 && (
                <div>
                    <h2 className="text-sm font-bold uppercase border-b border-gray-300 pb-1 mb-2">
                        EXPERIENCE
                    </h2>
                    {resumeData.experience.map((exp, idx) => (
                        <div key={idx} className="mb-3">
                            <div className="flex justify-between">
                                <p className="font-semibold">{exp.role}{exp.company && ` — ${exp.company}`}</p>
                                <p className="text-gray-600">{exp.duration}</p>
                            </div>
                            <ul className="list-disc list-inside ml-2 mt-1">
                                {exp.bullets.filter(b => b.trim()).map((bullet, bidx) => (
                                    <motion.li
                                        key={bidx}
                                        className="text-gray-700 rounded px-1"
                                        variants={elegantHighlightVariants}
                                        initial="initial"
                                        animate={enhancedFieldId === `exp-${idx}-${bidx}` ? "animate" : "initial"}
                                    >
                                        {bullet}
                                    </motion.li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            )}

            {/* Projects Section */}
            {resumeData.projects.length > 0 && (
                <div>
                    <h2 className="text-sm font-bold uppercase border-b border-gray-300 pb-1 mb-2">
                        PROJECTS
                    </h2>
                    {resumeData.projects.map((proj, idx) => (
                        <div key={idx} className="mb-3">
                            <div className="flex justify-between">
                                <p className="font-semibold">
                                    {proj.name}
                                    {proj.tech.length > 0 && (
                                        <span className="font-normal text-gray-600"> | Tech: {proj.tech.join(', ')}</span>
                                    )}
                                </p>
                            </div>
                            <ul className="list-disc list-inside ml-2 mt-1">
                                {proj.bullets.filter(b => b.trim()).map((bullet, bidx) => (
                                    <motion.li
                                        key={bidx}
                                        className="text-gray-700 rounded px-1"
                                        variants={elegantHighlightVariants}
                                        initial="initial"
                                        animate={enhancedFieldId === `proj-${idx}-${bidx}` ? "animate" : "initial"}
                                    >
                                        {bullet}
                                    </motion.li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            )}

            {/* Coding Profiles Section */}
            {resumeData.codingProfiles.length > 0 && resumeData.codingProfiles.some(cp => cp.platform || cp.username) && (
                <div>
                    <h2 className="text-sm font-bold uppercase border-b border-gray-300 pb-1 mb-2">
                        CODING PROFILES
                    </h2>
                    <ul className="list-disc list-inside ml-2">
                        {resumeData.codingProfiles.filter(cp => cp.platform || cp.username).map((profile, idx) => (
                            <li key={idx}>
                                <span className="font-semibold">{profile.platform}</span>
                                {profile.username && `: ${profile.username}`}
                                {profile.stat && ` — ${profile.stat}`}
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {/* Achievements Section */}
            {resumeData.achievements.filter(a => a.trim()).length > 0 && (
                <div>
                    <h2 className="text-sm font-bold uppercase border-b border-gray-300 pb-1 mb-2">
                        ACHIEVEMENTS
                    </h2>
                    <ul className="list-disc list-inside ml-2">
                        {resumeData.achievements.filter(a => a.trim()).map((achievement, idx) => (
                            <motion.li
                                key={idx}
                                className="rounded px-1"
                                variants={elegantHighlightVariants}
                                initial="initial"
                                animate={enhancedFieldId === `achievement-${idx}` ? "animate" : "initial"}
                            >
                                {achievement}
                            </motion.li>
                        ))}
                    </ul>
                </div>
            )}

            {/* Custom Sections */}
            {resumeData.customSections.map((section, idx) => (
                section.title && (
                    <div key={idx}>
                        <h2 className="text-sm font-bold uppercase border-b border-gray-300 pb-1 mb-2">
                            {section.title}
                        </h2>
                        <ul className="list-disc list-inside ml-2">
                            {section.items.filter(i => i.trim()).map((item, iidx) => (
                                <li key={iidx}>{item}</li>
                            ))}
                        </ul>
                    </div>
                )
            ))}
        </div>
    );
}
