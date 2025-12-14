
import React from 'react';
import { ResumeData } from '../types';
import { CheckCircleIcon, UserCircleIcon, DocumentTextIcon } from './icons';

interface Props {
  data: ResumeData;
  onConfirm: () => void;
  onCancel: () => void;
}

const FieldGroup = ({ label, value, isLink = false }: { label: string, value: string, isLink?: boolean }) => (
    <div className="flex flex-col">
        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">{label}</label>
        {isLink && value ? (
            <a href={value.startsWith('http') ? value : `https://${value}`} target="_blank" rel="noreferrer" className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline break-all">
                {value}
            </a>
        ) : (
            <div className="text-sm font-medium text-slate-800 dark:text-slate-200 break-words whitespace-pre-wrap leading-snug">
                {value || <span className="text-slate-400 italic font-normal">Not detected</span>}
            </div>
        )}
    </div>
);

// Internal Component for Form View
const ExtractedDataForm = ({ data }: { data: ResumeData }) => {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden m-4 max-w-4xl mx-auto w-full">
      {/* Header Bar */}
      <div className="bg-slate-50 dark:bg-slate-700/50 px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center sticky top-0 z-10 backdrop-blur-sm bg-opacity-90">
         <div className="flex items-center gap-2">
            <DocumentTextIcon className="w-5 h-5 text-slate-500" />
            <span className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">Extracted Resume Data</span>
         </div>
         <span className="text-[10px] bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 px-2 py-1 rounded font-bold border border-amber-200 dark:border-amber-800">
             Review Carefully
         </span>
      </div>

      <div className="divide-y divide-slate-100 dark:divide-slate-700">
          {/* Personal Information */}
          <div className="p-6">
              <h3 className="text-xs font-bold uppercase text-slate-400 mb-4 flex items-center gap-2">
                  <UserCircleIcon className="w-4 h-4" /> Personal Details
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <FieldGroup label="Full Name" value={data.fullName} />
                  <FieldGroup label="Email" value={data.email} />
                  <FieldGroup label="Phone" value={data.phone} />
                  <FieldGroup label="Location" value={data.location} />
                  <FieldGroup label="LinkedIn" value={data.linkedin || ""} isLink />
                  <FieldGroup label="Website" value={data.website || ""} isLink />
              </div>
          </div>

          {/* Professional Summary */}
          <div className="p-6">
              <h3 className="text-xs font-bold uppercase text-slate-400 mb-2">Professional Summary</h3>
              <div className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded-lg border border-slate-100 dark:border-slate-800">
                  <div className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap break-words">
                      {data.summary || <span className="italic text-slate-400">No summary extracted.</span>}
                  </div>
              </div>
          </div>

          {/* Experience Section */}
          <div className="p-6 bg-slate-50/50 dark:bg-slate-800/50">
              <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xs font-bold uppercase text-slate-400">Work Experience</h3>
                  <span className="text-xs font-medium text-slate-500 bg-white dark:bg-slate-700 px-2 py-0.5 rounded shadow-sm border border-slate-100 dark:border-slate-600">
                      {data.experience.length} Roles
                  </span>
              </div>
              <div className="space-y-6">
                  {data.experience.map((exp, i) => (
                      <div key={i} className="bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm relative group hover:border-blue-300 dark:hover:border-blue-700 transition-colors">
                          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2 mb-3">
                              <div>
                                  <h4 className="font-bold text-slate-900 dark:text-white text-base">{exp.position || "Unknown Role"}</h4>
                                  <div className="text-sm font-semibold text-slate-600 dark:text-slate-400">{exp.company || "Unknown Company"}</div>
                              </div>
                              <span className="text-xs font-mono font-medium text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded whitespace-nowrap">
                                  {exp.startDate} – {exp.current ? 'Present' : exp.endDate}
                              </span>
                          </div>
                          
                          <div className="border-t border-slate-100 dark:border-slate-800 pt-3 mt-1">
                              <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Description</label>
                              <div className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed pl-1 break-words">
                                  {exp.description ? (
                                      exp.description
                                  ) : (
                                      <span className="italic text-slate-400 opacity-70">No description content extracted.</span>
                                  )}
                              </div>
                          </div>
                      </div>
                  ))}
                  {data.experience.length === 0 && (
                      <div className="text-center p-8 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-lg">
                          <p className="text-slate-400">No work experience found.</p>
                      </div>
                  )}
              </div>
          </div>

          {/* Education & Skills Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-100 dark:divide-slate-700">
               {/* Education */}
               <div className="p-6">
                   <div className="flex items-center justify-between mb-4">
                       <h3 className="text-xs font-bold uppercase text-slate-400">Education</h3>
                       <span className="text-xs font-medium text-slate-500">{data.education.length} Items</span>
                   </div>
                   <div className="space-y-3">
                       {data.education.map((edu, i) => (
                           <div key={i} className="bg-slate-50 dark:bg-slate-900/50 p-3 rounded border border-slate-100 dark:border-slate-800">
                               <div className="font-bold text-sm text-slate-900 dark:text-white">{edu.school}</div>
                               <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                                   {edu.degree} {edu.field && <span className="opacity-75">• {edu.field}</span>}
                               </div>
                               <div className="text-[10px] font-mono text-slate-400 mt-1">{edu.graduationDate}</div>
                           </div>
                       ))}
                        {data.education.length === 0 && <span className="text-sm text-slate-400 italic">No education listed.</span>}
                   </div>
               </div>

               {/* Skills */}
               <div className="p-6">
                   <div className="flex items-center justify-between mb-4">
                       <h3 className="text-xs font-bold uppercase text-slate-400">Skills</h3>
                       <span className="text-xs font-medium text-slate-500">{data.skills.length} Items</span>
                   </div>
                   <div className="flex flex-wrap gap-2">
                       {data.skills.map((skill, i) => (
                           <span key={i} className="px-2.5 py-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded text-xs font-medium text-slate-700 dark:text-slate-300 shadow-sm break-words">
                               {skill.name}
                           </span>
                       ))}
                       {data.skills.length === 0 && <span className="text-sm text-slate-400 italic">No skills listed.</span>}
                   </div>
               </div>
          </div>
      </div>
    </div>
  );
};

export const VerificationModal: React.FC<Props> = ({ data, onConfirm, onCancel }) => {
  return (
    <div className="fixed inset-0 z-[250] flex items-center justify-center p-4 bg-slate-900/90 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-slate-100 dark:bg-slate-900 w-full max-w-5xl max-h-[90vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden relative border border-slate-700">
        
        {/* Header */}
        <div className="p-4 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row justify-between items-center gap-4 shrink-0">
            <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <CheckCircleIcon className="w-6 h-6 text-blue-500" />
                    Verify Extracted Data
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                   Ensure our AI correctly extracted your details. <span className="font-semibold text-amber-600 dark:text-amber-400">This data will be used as the base for optimization.</span>
                </p>
            </div>
            <div className="flex gap-2">
                <button 
                    onClick={onCancel} 
                    className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-2"
                    title="Close"
                >
                    &times;
                </button>
            </div>
        </div>

        {/* Content Area - Scrollable */}
        <div className="flex-1 overflow-y-auto bg-slate-100 dark:bg-slate-950/50 p-2 sm:p-4 md:p-6 scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-700">
             <ExtractedDataForm data={data} />
        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:p-5 bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row justify-between items-center gap-4 shrink-0 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] z-20">
            <div className="text-sm text-slate-600 dark:text-slate-300 hidden sm:block">
                <span className="font-bold text-blue-600 dark:text-blue-400">Confirm Baseline:</span> Use "Edit Manually" if text is jumbled or missing.
            </div>
            <div className="flex gap-3 w-full sm:w-auto">
                <button 
                    onClick={onCancel}
                    className="flex-1 sm:flex-none px-6 py-2.5 rounded-xl font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors border border-slate-200 dark:border-slate-600 text-sm sm:text-base"
                >
                    Edit Manually
                </button>
                <button 
                    onClick={onConfirm}
                    className="flex-1 sm:flex-none px-6 sm:px-8 py-2.5 rounded-xl font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-600/20 transition-all hover:-translate-y-0.5 flex items-center justify-center gap-2 text-sm sm:text-base"
                >
                    <CheckCircleIcon className="w-5 h-5" />
                    Data is Correct, Optimize
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};
