
import React, { useState, useRef, useEffect } from 'react';
import { analyzeResume, autoOptimizeResume } from '../services/geminiService';
import { 
    ExternalLinkIcon, ClipboardCheckIcon, PlusIcon, PrinterIcon
} from './icons';
import { AtsScorecard } from './AtsScorecard';
import { VerificationModal } from './VerificationModal';
import ResumeForm from './ResumeForm';
import ResumePreview from './ResumePreview';
import { ResumeData, Experience, Education, Skill } from '../types';
import * as pdfjsLib from 'pdfjs-dist';

// Initialize PDF.js worker
try {
    // @ts-ignore
    if (typeof window !== 'undefined' && !pdfjsLib.GlobalWorkerOptions.workerSrc) {
         // @ts-ignore
         pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@4.0.379/build/pdf.worker.min.mjs`;
    }
} catch (e) {
    console.error("Failed to set PDF worker", e);
}

interface ResumeBuilderProps {
    onOptimizeSearch: (keywords: string[]) => void;
}

const ResumeBuilder: React.FC<ResumeBuilderProps> = ({ onOptimizeSearch }) => {
    const [activeTab, setActiveTab] = useState<'editor' | 'preview'>('editor');
    const [isExtracting, setIsExtracting] = useState(false);
    const [showScorecard, setShowScorecard] = useState(false);
    const [showVerification, setShowVerification] = useState(false);
    const [pendingData, setPendingData] = useState<ResumeData | null>(null);
    const [history, setHistory] = useState<ResumeData[]>([]);
    const [historyIndex, setHistoryIndex] = useState(-1);
    const [isOptimizing, setIsOptimizing] = useState(false);
    
    // Preview Scaling State
    const previewContainerRef = useRef<HTMLDivElement>(null);
    const [previewScale, setPreviewScale] = useState(1);

    // Initial Form State
    const [formData, setFormData] = useState<ResumeData>({
        fullName: '',
        email: '',
        phone: '',
        location: '',
        linkedin: '',
        website: '',
        role: '',
        summary: '',
        experience: [],
        education: [],
        skills: [],
        templateId: 'ats-simple',
        themeColor: '#0f172a',
        sectionOrder: ['personal', 'experience', 'education', 'skills'],
        isFresher: false
    });

    // Dynamic Scale Calculation
    useEffect(() => {
        const updateScale = () => {
            if (previewContainerRef.current) {
                const containerW = previewContainerRef.current.clientWidth;
                // A4 width in px (210mm * 3.7795) approx 794px
                const targetW = 794; 
                // Add margins
                const margin = 32; 
                const availableW = Math.max(containerW - margin, 320);
                
                let s = availableW / targetW;
                // Clamp scale between 0.35 and 1.2
                s = Math.min(Math.max(s, 0.35), 1.2);
                setPreviewScale(s);
            }
        };

        const observer = new ResizeObserver(() => {
             requestAnimationFrame(updateScale);
        });
        
        if (previewContainerRef.current) {
            observer.observe(previewContainerRef.current);
        }
        
        // Initial call
        updateScale();
        
        return () => observer.disconnect();
    }, [activeTab]);

    // History Management
    const updateFormData = (newData: ResumeData) => {
        setFormData(newData);
        const newHistory = history.slice(0, historyIndex + 1);
        newHistory.push(newData);
        // Limit history size
        if (newHistory.length > 20) newHistory.shift();
        setHistory(newHistory);
        setHistoryIndex(newHistory.length - 1);
    };

    const undo = () => {
        if (historyIndex > 0) {
            setHistoryIndex(historyIndex - 1);
            setFormData(history[historyIndex - 1]);
        }
    };

    const redo = () => {
        if (historyIndex < history.length - 1) {
            setHistoryIndex(historyIndex + 1);
            setFormData(history[historyIndex + 1]);
        }
    };

    // --- PDF Extraction Logic ---
    const extractTextFromPDF = async (file: File): Promise<string> => {
        try {
            const arrayBuffer = await file.arrayBuffer();
            // @ts-ignore
            const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
            const pdf = await loadingTask.promise;
            let fullText = '';

            for (let i = 1; i <= pdf.numPages; i++) {
                const page = await pdf.getPage(i);
                const textContent = await page.getTextContent();
                // @ts-ignore
                const pageText = textContent.items.map((item) => item.str).join(' ');
                fullText += pageText + '\n\n';
            }
            return fullText;
        } catch (e) {
            console.error("PDF Read Error:", e);
            throw new Error("Could not read PDF");
        }
    };

    const handleFileUpload = async (file: File) => {
        setIsExtracting(true);
        try {
            let text = '';
            if (file.type === 'application/pdf') {
                text = await extractTextFromPDF(file);
            } else {
                text = await file.text();
            }
            
            const result = await analyzeResume(text);
            
            // Map AI Result to ResumeData structure
            const newExperience: Experience[] = (result.parsed_profile.experience || []).map((e: any) => {
                // Ensure description is a string
                let desc = e.description || "";
                if (Array.isArray(desc)) desc = desc.join('\n');
                else if (typeof desc !== 'string') desc = String(desc);

                return {
                    id: Math.random().toString(36).substr(2, 9),
                    company: e.company || "",
                    position: e.position || "",
                    startDate: e.startDate || "",
                    endDate: e.endDate || "",
                    current: e.current || false,
                    description: desc
                };
            });

            const newEducation: Education[] = (result.parsed_profile.education || []).map((e: any) => ({
                id: Math.random().toString(36).substr(2, 9),
                school: e.school || "",
                degree: e.degree || "",
                field: e.field || "",
                graduationDate: e.graduationDate || ""
            }));

            const newSkills: Skill[] = (result.parsed_profile.skills || []).map((s: string) => ({
                id: Math.random().toString(36).substr(2, 9),
                name: s,
                level: 'Intermediate'
            }));

            const newData = {
                ...formData,
                fullName: result.parsed_profile?.name || formData.fullName,
                email: result.parsed_profile?.email || formData.email,
                phone: result.parsed_profile?.phone || formData.phone,
                location: result.parsed_profile?.location || formData.location,
                role: result.parsed_profile?.role || formData.role,
                linkedin: result.parsed_profile?.linkedin || formData.linkedin,
                website: result.parsed_profile?.website || formData.website,
                summary: result.parsed_profile?.summary || formData.summary,
                experience: newExperience,
                education: newEducation,
                skills: newSkills
            };

            setPendingData(newData);
            setShowVerification(true);
        } catch (error) {
            console.error("Extraction error", error);
            alert("Failed to read file.");
        } finally {
            setIsExtracting(false);
        }
    };

    const handleVerificationConfirm = () => {
        if (pendingData) {
            updateFormData(pendingData);
            setShowVerification(false);
            setPendingData(null);
            setShowScorecard(true);
        }
    };

    const handleAutoFix = async (issues: string[]) => {
        setIsOptimizing(true);
        try {
            // Create a sanitized copy of data for AI to process
            const payload = {
                fullName: formData.fullName,
                role: formData.role,
                summary: formData.summary,
                experience: formData.experience,
                skills: formData.skills,
                education: formData.education
            };

            const optimizedPartial = await autoOptimizeResume(payload, issues);
            
            if (optimizedPartial && (optimizedPartial.summary || optimizedPartial.experience)) {
                // Ensure experience descriptions are strings
                const optimizedExperience = (optimizedPartial.experience || []).map((e: any) => {
                    let desc = e.description || "";
                    if (Array.isArray(desc)) desc = desc.join('\n');
                    return { ...e, description: desc };
                });

                updateFormData({
                    ...formData,
                    summary: optimizedPartial.summary || formData.summary,
                    experience: optimizedExperience.length > 0 ? optimizedExperience : formData.experience,
                    templateId: 'ats-simple', // Enforce ATS template
                });
                alert("Resume optimized based on ATS feedback!");
            }
        } catch (e) {
            console.error(e);
            alert("Optimization failed.");
        } finally {
            setIsOptimizing(false);
            setShowScorecard(false);
        }
    };

    return (
        <div className="flex flex-col h-full bg-gray-100 overflow-hidden print:bg-white print:overflow-visible print:h-auto">
             {/* Header */}
             <div className="bg-white border-b border-gray-200 px-4 md:px-6 py-4 flex justify-between items-center shrink-0 z-10 print:hidden">
                <div className="flex items-center gap-4">
                    <h2 className="text-lg md:text-xl font-bold text-gray-900 flex items-center gap-2">
                        Resume Builder
                        <span className="hidden sm:inline-block bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded-full uppercase tracking-wide">Beta</span>
                    </h2>
                    
                    {/* Mobile Tabs */}
                    <div className="flex bg-gray-100 p-1 rounded-lg lg:hidden">
                        <button 
                            onClick={() => setActiveTab('editor')}
                            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${activeTab === 'editor' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500'}`}
                        >
                            Editor
                        </button>
                        <button 
                            onClick={() => setActiveTab('preview')}
                            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${activeTab === 'preview' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500'}`}
                        >
                            Preview
                        </button>
                    </div>
                </div>

                <div className="flex items-center gap-2 md:gap-3">
                     <button
                        onClick={() => setShowScorecard(true)}
                        className="flex items-center gap-1.5 text-indigo-600 font-bold text-xs md:text-sm bg-indigo-50 px-3 py-2 rounded-lg hover:bg-indigo-100 transition-colors"
                     >
                         <ClipboardCheckIcon className="h-4 w-4" />
                         <span className="hidden sm:inline">Check Score</span>
                     </button>
                     <button 
                        onClick={() => window.print()} 
                        className="flex items-center gap-1.5 bg-gray-900 text-white px-3 md:px-4 py-2 rounded-lg text-xs md:text-sm font-bold hover:bg-gray-800 transition-colors shadow-sm"
                     >
                         <PrinterIcon className="h-4 w-4" />
                         <span className="hidden sm:inline">Download PDF</span>
                     </button>
                </div>
             </div>

             {/* Main Content Split View */}
             <div className="flex flex-1 overflow-hidden relative print:overflow-visible print:h-auto">
                
                {/* Left Panel: Resume Form */}
                <div className={`w-full lg:w-1/2 h-full overflow-y-auto border-r border-gray-200 bg-gray-50 scroll-smooth ${activeTab === 'preview' ? 'hidden lg:block' : 'block'} print:hidden`}>
                     <div className="max-w-2xl mx-auto pt-6 px-4 md:px-6">
                        <ResumeForm 
                            data={formData}
                            onChange={updateFormData}
                            onUpload={handleFileUpload}
                            isUploading={isExtracting}
                            isPremium={true} 
                            onPremiumCheck={() => alert("Upgrade to Premium for this feature!")}
                            onUndo={undo}
                            onRedo={redo}
                            canUndo={historyIndex > 0}
                            canRedo={historyIndex < history.length - 1}
                        />
                     </div>
                </div>

                {/* Right Panel: Live Preview */}
                {/* Changed overflow-hidden to overflow-y-auto and added padding bottom */}
                <div 
                    id="preview-container" 
                    ref={previewContainerRef}
                    className={`w-full lg:w-1/2 h-full overflow-y-auto bg-gray-200/50 flex flex-col items-center justify-start py-8 pb-32 ${activeTab === 'editor' ? 'hidden lg:flex' : 'flex'} print:block print:w-full print:bg-white print:p-0 print:overflow-visible print:h-auto`}
                >
                     {/* The scaled wrapper */}
                     <div 
                        style={{ 
                            transform: `scale(${previewScale})`,
                            transformOrigin: 'top center',
                            width: '210mm', // Fixed width for A4
                            // Ensure height is not collapsed
                            minHeight: '297mm' 
                        }}
                        className="shadow-2xl transition-transform duration-200 ease-out print:transform-none print:shadow-none bg-white origin-top"
                     >
                        <ResumePreview data={formData} />
                     </div>
                </div>

             </div>
             
             {showScorecard && (
                <AtsScorecard 
                    data={formData}
                    onClose={() => setShowScorecard(false)}
                    onOptimize={handleAutoFix}
                    isOptimizing={isOptimizing}
                />
             )}

             {showVerification && pendingData && (
                 <VerificationModal 
                    data={pendingData}
                    onConfirm={handleVerificationConfirm}
                    onCancel={() => { setShowVerification(false); setPendingData(null); }}
                 />
             )}
        </div>
    );
};

export default ResumeBuilder;
