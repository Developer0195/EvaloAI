
import React from 'react';
import { ResumeData, Experience, Education, Skill } from '../types';

interface Props {
  data: ResumeData;
}

// Standard A4 Paper Styles - Pixel perfect width for A4 at 96 DPI is approx 794px, but using mm is safer for print.
const PAGE_CLASS = "w-[210mm] min-h-[297mm] bg-white shadow-2xl mb-10 print:w-full print:min-h-0 print:shadow-none print:mb-0 relative overflow-hidden";

// --- Helper Functions ---

const formatDate = (dateString: string) => {
    if (!dateString) return "";
    const str = String(dateString);
    const clean = str.trim();
    if (!clean) return "";
    if (clean.toLowerCase() === 'present' || clean.toLowerCase() === 'current') return 'Present';
    if (/^\d{4}$/.test(clean)) return clean;
    const date = new Date(clean);
    if (isNaN(date.getTime())) return clean;
    return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
};

const compareExperiences = (a: Experience, b: Experience) => {
    const getDateVal = (dateStr: string, isCurrent: boolean) => {
        if (isCurrent) return new Date().getTime() + 86400000 * 365 * 10; 
        if (!dateStr) return 0;
        const d = new Date(dateStr);
        return isNaN(d.getTime()) ? 0 : d.getTime();
    };
    const endA = getDateVal(a.endDate, a.current);
    const endB = getDateVal(b.endDate, b.current);
    if (endA !== endB) return endB - endA; 
    const startA = getDateVal(a.startDate, false);
    const startB = getDateVal(b.startDate, false);
    return startB - startA;
};

const ensureUrl = (url: string) => {
    if (!url) return "";
    const cleanUrl = url.trim();
    if (/^https?:\/\//i.test(cleanUrl)) return cleanUrl;
    return `https://${cleanUrl}`;
};

// --- Helper Components ---

const ContactInfo = ({ data, separator = "|", className = "", style = {}, iconMode = false }: { data: ResumeData, separator?: React.ReactNode, className?: string, style?: React.CSSProperties, iconMode?: boolean }) => (
    <div className={`flex flex-wrap gap-y-1 gap-x-3 text-sm items-center leading-normal ${className}`} style={style}>
        {data.location && (
            <div className="flex items-center gap-1">
                <span>{data.location}</span>
                {!iconMode && (data.phone || data.email) && <span className="opacity-40 text-[0.8em]">{separator}</span>}
            </div>
        )}
        {data.phone && (
            <div className="flex items-center gap-1">
                <span>{data.phone}</span>
                {!iconMode && data.email && <span className="opacity-40 text-[0.8em]">{separator}</span>}
            </div>
        )}
        {data.email && (
            <div className="flex items-center gap-1">
                 <span>{data.email}</span>
            </div>
        )}
        {(data.linkedin || data.website) && <div className={`w-full ${iconMode ? 'h-1' : 'h-0'}`}></div>}
        {data.linkedin && (
            <div className="flex items-center gap-1">
                 {!iconMode && (data.location || data.phone || data.email) && <span className="opacity-40 text-[0.8em] hidden sm:inline">{separator}</span>}
                 <a href={ensureUrl(data.linkedin)} target="_blank" rel="noreferrer" className="hover:underline font-medium">LinkedIn</a>
            </div>
        )}
        {data.website && (
            <div className="flex items-center gap-1">
                 {!iconMode && (data.location || data.phone || data.email || data.linkedin) && <span className="opacity-40 text-[0.8em] hidden sm:inline">{separator}</span>}
                 <a href={ensureUrl(data.website)} target="_blank" rel="noreferrer" className="hover:underline font-medium">Portfolio</a>
            </div>
        )}
    </div>
);

const Description = ({ text, className = "" }: { text: string, className?: string }) => {
    if (!text) return null;
    
    // Safety check: ensure text is a string
    // This handles cases where API might return an array of strings or other types
    let contentStr = "";
    if (typeof text === 'string') {
        contentStr = text;
    } else if (Array.isArray(text)) {
        contentStr = (text as any[]).join('\n');
    } else {
        contentStr = String(text);
    }
    
    // Split by newline or explicit bullet points
    // Some users copy paste from Word where bullets are char codes.
    const lines = contentStr.split(/\r?\n/).map(l => l.trim()).filter(l => l);

    if (lines.length === 0) return null;

    return (
        <ul className={`list-disc list-outside ml-3.5 space-y-1.5 ${className}`}>
            {lines.map((line, i) => {
                // Remove bullet chars from start to avoid double bullets
                // Includes: standard bullet, mid-dot, triangular bullet, hyphens, asterisks
                const content = line.replace(/^[\u2022\u00b7\u2023\u2043\u2013\u2014\-\*➢▪]\s*/, "");
                return <li key={i} className="pl-0.5 text-inherit leading-relaxed break-words text-justify">{content}</li>;
            })}
        </ul>
    );
};

// --- Section Renderers ---

const ExperienceSection = ({ data, titleClass, itemWrapperClass, roleClass, companyClass, dateClass, descriptionClass = "", sectionClass = "mb-6", titleStyle = {}, roleStyle = {} }: any) => {
    const sortedExperience = [...data.experience].sort(compareExperiences);
    
    return data.experience.length > 0 ? (
        <section className={sectionClass}>
            <h2 className={titleClass} style={titleStyle}>
                {data.isFresher ? "Projects & Internships" : "Experience"}
            </h2>
            <div className="space-y-5">
                {sortedExperience.map((exp: Experience) => {
                    const start = formatDate(exp.startDate);
                    const end = exp.current ? 'Present' : formatDate(exp.endDate);
                    const hasDates = !!(start || end);
                    
                    return (
                    <div key={exp.id}>
                        <div className={itemWrapperClass}>
                            <div className="flex-1">
                                {exp.position && <h3 className={roleClass} style={roleStyle}>{exp.position}</h3>}
                                <div className={companyClass}>
                                    {exp.company}
                                </div>
                            </div>
                            {hasDates && <div className={`whitespace-nowrap ${dateClass}`}>{start} – {end}</div>}
                        </div>
                        <div className="mt-1.5">
                             <Description text={exp.description} className={descriptionClass} />
                        </div>
                    </div>
                )})}
            </div>
        </section>
    ) : null;
};

const EducationSection = ({ data, titleClass, itemWrapperClass, schoolClass, degreeClass, dateClass, sectionClass = "mb-6", titleStyle = {} }: any) => (
    data.education.length > 0 ? (
        <section className={sectionClass}>
            <h2 className={titleClass} style={titleStyle}>Education</h2>
            <div className="space-y-3">
                {data.education.map((edu: Education) => (
                    <div key={edu.id}>
                        <div className={itemWrapperClass}>
                             <h3 className={schoolClass}>{edu.school}</h3>
                             {edu.graduationDate && <span className={dateClass}>{formatDate(edu.graduationDate)}</span>}
                        </div>
                        <div className={degreeClass}>
                            {edu.degree}
                            {edu.degree && edu.field && <span>, </span>}
                            {edu.field}
                        </div>
                    </div>
                ))}
            </div>
        </section>
    ) : null
);

const SkillsSection = ({ data, titleClass, pillClass, containerClass, sectionClass = "mb-6", titleStyle = {} }: any) => {
    if (data.skills.length === 0) return null;
    const hasCategories = data.skills.some((s: Skill) => s.name.includes(':'));

    return (
        <section className={sectionClass}>
            <h2 className={titleClass} style={titleStyle}>Skills</h2>
            {hasCategories ? (
                <div className="space-y-2 text-sm leading-relaxed">
                    {data.skills.map((skill: Skill) => {
                        const parts = skill.name.split(':');
                        const category = parts[0];
                        const items = parts.slice(1).join(':');
                        return (
                             <div key={skill.id} className="pl-1">
                                {items ? (
                                    <>
                                        <span className="font-bold opacity-90">{category}:</span>
                                        <span className="opacity-80">{items}</span>
                                    </>
                                ) : (
                                    <span className="opacity-80">{skill.name}</span>
                                )}
                             </div>
                        );
                    })}
                </div>
            ) : (
                <div className={containerClass}>
                    {data.skills.map((skill: Skill) => (
                        <span key={skill.id} className={pillClass}>
                            {skill.name}
                        </span>
                    ))}
                </div>
            )}
        </section>
    );
};

// --- Templates ---

const ModernTemplate: React.FC<Props> = ({ data }) => {
    const themeColor = data.themeColor || '#0f172a'; 

    return (
        <div className={`${PAGE_CLASS} flex`}>
            {/* Sidebar (32%) */}
            <div className="w-[32%] text-white p-8 pt-10 flex flex-col gap-8 min-h-full" style={{ backgroundColor: themeColor }}>
                 
                 {/* Name Block in Sidebar */}
                 <div className="mb-2">
                    <h1 className="text-3xl font-bold uppercase tracking-wide leading-tight mb-2 break-words">{data.fullName}</h1>
                    <div className="text-sm font-medium opacity-80 uppercase tracking-widest border-b border-white/20 pb-4 mb-4 break-words">
                        {data.experience[0]?.position || "Professional"}
                    </div>
                 </div>

                 {/* Contact Stacked */}
                 <div className="text-sm opacity-90 space-y-2 break-words">
                    {data.email && <div className="break-all">{data.email}</div>}
                    {data.phone && <div>{data.phone}</div>}
                    {data.location && <div>{data.location}</div>}
                    {data.linkedin && <a href={ensureUrl(data.linkedin)} target="_blank" rel="noreferrer" className="block hover:underline truncate">LinkedIn Profile</a>}
                    {data.website && <a href={ensureUrl(data.website)} target="_blank" rel="noreferrer" className="block hover:underline truncate">Portfolio / Website</a>}
                 </div>

                 {/* Education in Sidebar */}
                 <EducationSection 
                    data={data}
                    titleClass="text-xs font-bold uppercase tracking-widest opacity-70 mb-4 border-b border-white/20 pb-1"
                    itemWrapperClass="mb-0.5"
                    schoolClass="font-bold text-white text-sm"
                    degreeClass="text-white/80 text-xs leading-snug"
                    dateClass="text-white/60 text-[10px] block mt-0.5"
                 />

                 {/* Skills in Sidebar */}
                 <SkillsSection 
                    data={data}
                    titleClass="text-xs font-bold uppercase tracking-widest opacity-70 mb-4 border-b border-white/20 pb-1"
                    containerClass="flex flex-wrap gap-2"
                    pillClass="bg-white/10 text-white text-xs px-2.5 py-1 rounded-md mb-1"
                 />
            </div>

            {/* Main Content (68%) */}
            <div className="w-[68%] p-10 pt-12 text-slate-800 bg-white">
                 {data.summary && (
                    <section className="mb-8">
                        <h2 className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-3 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: themeColor }}></span>
                            Profile
                        </h2>
                        <p className="text-sm leading-relaxed text-slate-700">{data.summary}</p>
                    </section>
                 )}

                 <ExperienceSection 
                    data={data}
                    titleClass="text-sm font-bold uppercase tracking-widest text-slate-400 mb-6 flex items-center gap-2"
                    itemWrapperClass="flex justify-between items-baseline mb-2"
                    roleClass="font-bold text-lg text-slate-900"
                    companyClass="font-semibold text-slate-600 text-sm"
                    dateClass="text-slate-400 text-xs font-medium"
                    descriptionClass="text-sm text-slate-700"
                 />
            </div>
        </div>
    );
};

const ClassicTemplate: React.FC<Props> = ({ data }) => {
    const themeColor = data.themeColor || '#0f172a';

    const renderSection = (id: string) => {
        switch(id) {
            case 'experience': return (
                <ExperienceSection 
                    key={id}
                    data={data}
                    titleClass="text-lg font-bold border-b border-slate-300 pb-2 mb-6 uppercase tracking-wide text-slate-800"
                    titleStyle={{ color: themeColor }}
                    itemWrapperClass="flex justify-between items-baseline mb-2"
                    roleClass="font-bold text-md text-slate-900"
                    companyClass="text-slate-700 italic"
                    dateClass="text-slate-500 font-sans text-xs uppercase tracking-wide"
                    descriptionClass="text-sm leading-relaxed text-slate-700"
                />
            );
            case 'education': return (
                <EducationSection 
                    key={id}
                    data={data}
                    titleClass="text-lg font-bold border-b border-slate-300 pb-2 mb-6 uppercase tracking-wide text-slate-800"
                    titleStyle={{ color: themeColor }}
                    itemWrapperClass="mb-1"
                    schoolClass="font-bold text-slate-900"
                    degreeClass="text-slate-700 italic text-sm"
                    dateClass="text-slate-500 font-sans text-xs block mt-1"
                />
            );
            case 'skills': return (
                <SkillsSection 
                    key={id}
                    data={data}
                    titleClass="text-lg font-bold border-b border-slate-300 pb-2 mb-6 uppercase tracking-wide text-slate-800"
                    titleStyle={{ color: themeColor }}
                    containerClass="flex flex-wrap gap-x-4 gap-y-2"
                    pillClass="text-sm border-b border-dotted border-slate-400 pb-0.5"
                />
            );
            default: return null;
        }
    };

    return (
        <div className={`${PAGE_CLASS} p-12 text-slate-900 font-serif`}>
            {/* Header */}
            <header className="text-center border-b-[3px] border-double border-slate-200 pb-8 mb-8">
                <h1 className="text-4xl font-bold mb-3 tracking-tight text-slate-900 uppercase">{data.fullName}</h1>
                <div className="text-md italic text-slate-600 mb-4">{data.experience[0]?.position}</div>
                <ContactInfo 
                    data={data} 
                    separator={<span className="text-slate-400 mx-2">•</span>} 
                    className="justify-center text-slate-600 font-sans text-xs uppercase tracking-wider" 
                />
            </header>

            {data.summary && (
                <section className="mb-8 px-4">
                     <h2 className="text-center text-sm font-bold uppercase tracking-widest text-slate-400 mb-4">Professional Summary</h2>
                     <p className="text-sm leading-7 text-center max-w-3xl mx-auto text-slate-700">{data.summary}</p>
                </section>
            )}

            <div className="max-w-4xl mx-auto space-y-8">
                {data.sectionOrder.filter(id => id !== 'personal').map(id => renderSection(id))}
            </div>
        </div>
    );
};

const ElegantTemplate: React.FC<Props> = ({ data }) => {
    const themeColor = data.themeColor || '#44403c';

    return (
        <div className={`${PAGE_CLASS} p-12 bg-white text-slate-800`}>
            {/* Header: Left Align Name, Right Align Details */}
            <header className="flex justify-between items-start border-t-4 pt-10 mb-12" style={{ borderColor: themeColor }}>
                <div>
                    <h1 className="text-5xl font-light tracking-tight mb-2 text-slate-900">{data.fullName}</h1>
                    <div className="text-xl font-light text-slate-500">{data.experience[0]?.position}</div>
                </div>
                <div className="text-right text-sm space-y-1 text-slate-500 font-light">
                     {data.email && <div>{data.email}</div>}
                     {data.phone && <div>{data.phone}</div>}
                     {data.location && <div>{data.location}</div>}
                     {(data.linkedin || data.website) && (
                         <div className="flex gap-3 justify-end mt-2">
                             {data.linkedin && <a href={ensureUrl(data.linkedin)} target="_blank" rel="noreferrer" className="hover:text-slate-800 transition-colors">LinkedIn</a>}
                             {data.website && <a href={ensureUrl(data.website)} target="_blank" rel="noreferrer" className="hover:text-slate-800 transition-colors">Portfolio</a>}
                         </div>
                     )}
                </div>
            </header>

            {/* Layout: 2 Columns (Main: 65%, Side: 30%) */}
            <div className="flex gap-12">
                <div className="w-[65%]">
                    {data.summary && (
                        <section className="mb-10">
                            <h2 className="text-xs font-bold uppercase tracking-[0.2em] mb-4 text-slate-400">Profile</h2>
                            <p className="text-sm leading-7 font-light text-slate-700">{data.summary}</p>
                        </section>
                    )}

                    <ExperienceSection 
                        data={data}
                        titleClass="text-xs font-bold uppercase tracking-[0.2em] mb-6 text-slate-400"
                        itemWrapperClass="mb-2"
                        roleClass="font-medium text-lg text-slate-900"
                        companyClass="text-slate-500 font-light"
                        dateClass="text-slate-400 text-xs ml-2 font-mono"
                        descriptionClass="text-sm font-light text-slate-700 leading-relaxed"
                    />
                </div>

                <div className="w-[30%] space-y-10">
                    <EducationSection 
                        data={data}
                        titleClass="text-xs font-bold uppercase tracking-[0.2em] mb-6 text-slate-400"
                        itemWrapperClass="mb-1"
                        schoolClass="font-medium text-slate-900"
                        degreeClass="text-sm font-light text-slate-600"
                        dateClass="block text-xs text-slate-400 mt-1 font-mono"
                    />

                    <SkillsSection 
                        data={data}
                        titleClass="text-xs font-bold uppercase tracking-[0.2em] mb-6 text-slate-400"
                        containerClass="flex flex-col gap-2"
                        pillClass="text-sm font-light text-slate-700 border-b border-slate-100 pb-1"
                    />
                </div>
            </div>
        </div>
    );
};

const AtsSimpleTemplate: React.FC<Props> = ({ data }) => {
    // ATS prefers black/dark text
    const themeColor = data.themeColor || '#000000';

    const renderSection = (id: string) => {
        switch(id) {
            case 'experience': return (
                <ExperienceSection 
                    key={id}
                    data={data}
                    titleClass="text-sm font-bold uppercase border-b border-black mb-3 pb-1 tracking-wider"
                    titleStyle={{ color: themeColor }}
                    itemWrapperClass="flex justify-between items-baseline mb-1"
                    roleClass="text-sm font-bold uppercase"
                    companyClass="text-sm font-bold"
                    dateClass="text-sm font-bold whitespace-nowrap"
                    descriptionClass="text-sm"
                    sectionClass="mb-6"
                />
            );
            case 'education': return (
                <EducationSection 
                    key={id}
                    data={data}
                    titleClass="text-sm font-bold uppercase border-b border-black mb-3 pb-1 tracking-wider"
                    titleStyle={{ color: themeColor }}
                    itemWrapperClass="flex justify-between items-baseline mb-1"
                    schoolClass="text-sm font-bold"
                    degreeClass="text-sm"
                    dateClass="text-sm font-bold"
                    sectionClass="mb-6"
                />
            );
            case 'skills': return (
                <SkillsSection 
                    key={id}
                    data={data}
                    titleClass="text-sm font-bold uppercase border-b border-black mb-3 pb-1 tracking-wider"
                    titleStyle={{ color: themeColor }}
                    containerClass="text-sm leading-normal text-left"
                    pillClass="after:content-[','] after:mr-1 last:after:content-none"
                    sectionClass="mb-0"
                />
            );
            default: return null;
        }
    };

    return (
        <div className={`${PAGE_CLASS} p-12 text-black font-sans bg-white`}>
            <header className="mb-8 border-b border-black pb-4">
                <h1 className="text-3xl font-bold uppercase mb-2 tracking-wide" style={{ color: themeColor }}>{data.fullName}</h1>
                {data.experience[0]?.position && <div className="text-lg font-bold text-slate-800 mb-2">{data.experience[0]?.position}</div>}
                <ContactInfo data={data} separator="|" className="text-sm text-black" />
            </header>

            {data.summary && (
                <section className="mb-6">
                    <h2 className="text-sm font-bold uppercase border-b border-black mb-3 pb-1 tracking-wider" style={{ color: themeColor }}>Summary</h2>
                    <p className="text-sm leading-normal text-left">{data.summary}</p>
                </section>
            )}

            {data.sectionOrder.filter(id => id !== 'personal').map(id => renderSection(id))}
        </div>
    );
};

const ResumePreview: React.FC<Props> = ({ data }) => {
    switch (data.templateId) {
        case 'modern': return <ModernTemplate data={data} />;
        case 'classic': return <ClassicTemplate data={data} />;
        case 'elegant': return <ElegantTemplate data={data} />;
        case 'ats-simple': return <AtsSimpleTemplate data={data} />;
        default: return <ModernTemplate data={data} />;
    }
};

export default ResumePreview;
