
import React, { useState, useRef, useEffect } from 'react';
import { ResumeData, Experience, Education, TemplateId, Skill, CustomTemplate } from '../types';
import { ChevronDownIcon, PlusIcon, SparklesIcon, TrashIcon, CloudArrowUpIcon, Bars3Icon, LockIcon, CheckCircleIcon, MagnifyingGlassIcon, EyeIcon, ArrowUturnLeftIcon, ArrowUturnRightIcon } from './icons';
import { generateProfessionalSummary, optimizeJobDescription, suggestSkills, generateFresherProfile, generateFresherObjective } from '../services/geminiService';

interface Props {
  data: ResumeData;
  onChange: (data: ResumeData) => void;
  onUpload: (file: File) => void;
  isUploading: boolean;
  isPremium: boolean;
  onPremiumCheck: () => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

interface SectionProps {
  title: string;
  children: React.ReactNode;
  isOpen: boolean;
  onToggle: () => void;
  onDragStart?: (e: React.DragEvent) => void;
  onDragOver?: (e: React.DragEvent) => void;
  onDrop?: (e: React.DragEvent) => void;
  draggable?: boolean;
  id?: string;
  isHidden?: boolean;
}

const THEME_COLORS = [
  { name: 'Slate', hex: '#0f172a' },
  { name: 'Gray', hex: '#374151' },
  { name: 'Zinc', hex: '#18181b' },
  { name: 'Neutral', hex: '#171717' },
  { name: 'Stone', hex: '#1c1917' },
  { name: 'Red', hex: '#dc2626' },
  { name: 'Orange', hex: '#ea580c' },
  { name: 'Amber', hex: '#d97706' },
  { name: 'Yellow', hex: '#ca8a04' },
  { name: 'Lime', hex: '#65a30d' },
  { name: 'Green', hex: '#16a34a' },
  { name: 'Emerald', hex: '#059669' },
  { name: 'Teal', hex: '#0d9488' },
  { name: 'Cyan', hex: '#0891b2' },
  { name: 'Sky', hex: '#0284c7' },
  { name: 'Blue', hex: '#2563eb' },
  { name: 'Indigo', hex: '#4f46e5' },
  { name: 'Violet', hex: '#7c3aed' },
  { name: 'Purple', hex: '#9333ea' },
  { name: 'Fuchsia', hex: '#c026d3' },
  { name: 'Pink', hex: '#db2777' },
  { name: 'Rose', hex: '#e11d48' }
];

const SEARCH_TARGETS = [
    { label: 'Personal Information', id: 'personal', section: 'personal' },
    { label: 'Experience / Projects', id: 'experience', section: 'experience' },
    { label: 'Education', id: 'education', section: 'education' },
    { label: 'Skills', id: 'skills', section: 'skills' },
    { label: 'Summary / Objective', id: 'summary-area', section: 'personal' },
    { label: 'Import from PDF', id: 'import-section', section: null },
    { label: 'Student / Fresher Wizard', id: 'fresher-section', section: null },
    { label: 'Design & Templates', id: 'design-section', section: null },
];

const OPTIONAL_SECTIONS = ['experience', 'education', 'skills'];

// Section Component
const Section: React.FC<SectionProps> = ({ 
    title, 
    children, 
    isOpen, 
    onToggle,
    onDragStart,
    onDragOver,
    onDrop,
    draggable,
    id,
    isHidden
}) => (
  <div 
    id={id}
    className={`group bg-white dark:bg-slate-900 border rounded-xl mb-4 overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.25,0.8,0.25,1)] 
      ${isHidden ? 'opacity-50 grayscale border-dashed' : ''}
      ${isOpen 
        ? 'border-blue-500/30 dark:border-blue-500/30 ring-4 ring-blue-500/5 shadow-xl translate-y-0 hover:shadow-2xl hover:shadow-blue-500/10 hover:border-blue-400/50 dark:hover:border-blue-500/50' 
        : 'border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-lg hover:border-blue-400/50 dark:hover:border-blue-700 hover:-translate-y-1'
      }
      ${draggable ? 'cursor-move' : ''}
    `}
    draggable={draggable && !isHidden}
    onDragStart={onDragStart}
    onDragOver={onDragOver}
    onDrop={onDrop}
  >
    <div className={`w-full px-6 py-5 flex justify-between items-center cursor-pointer select-none transition-colors duration-300 ${isOpen ? 'bg-gradient-to-r from-blue-50/50 to-transparent dark:from-blue-900/10' : 'bg-transparent hover:bg-slate-50 dark:hover:bg-slate-800/50'}`} onClick={onToggle}>
      <div className="flex items-center gap-4 flex-1">
        {draggable && !isHidden && <Bars3Icon className="w-5 h-5 text-slate-300 dark:text-slate-600 group-hover:text-blue-500 transition-colors" />}
        <h3 className={`font-bold text-lg tracking-tight transition-colors ${isOpen ? 'text-blue-600 dark:text-blue-400' : 'text-slate-700 dark:text-slate-300 group-hover:text-blue-600 dark:group-hover:text-blue-400'}`}>
            {title}
            {isHidden && <span className="ml-2 text-xs font-normal text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">Hidden</span>}
        </h3>
      </div>
      <button className={`p-1.5 rounded-full transition-all duration-300 ${isOpen ? 'bg-blue-100 dark:bg-blue-900/40 text-blue-600 rotate-180' : 'text-slate-400 group-hover:bg-slate-100 dark:group-hover:bg-slate-800 group-hover:text-blue-500'}`}>
          <ChevronDownIcon className="w-4 h-4" />
      </button>
    </div>
    {isOpen && !isHidden && <div className="p-6 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 animate-in slide-in-from-top-2 duration-300 cursor-default">{children}</div>}
  </div>
);

// --- Template SVG Previews ---
const ModernPreview = () => (
  <svg viewBox="0 0 100 140" className="w-full h-full bg-white shadow-sm" preserveAspectRatio="none">
    <rect x="0" y="0" width="32" height="140" fill="currentColor" className="text-slate-800" />
    <rect x="4" y="10" width="24" height="4" fill="white" rx="0.5" />
    <rect x="4" y="20" width="15" height="1" fill="white" opacity="0.5" />
    <rect x="4" y="23" width="20" height="1" fill="white" opacity="0.5" />
    <rect x="4" y="50" width="10" height="2" fill="white" opacity="0.7" />
    <rect x="4" y="55" width="24" height="30" fill="white" opacity="0.2" rx="0.5" />
    <rect x="40" y="10" width="15" height="2" fill="#94a3b8" />
    <rect x="40" y="15" width="50" height="12" fill="#f1f5f9" rx="0.5" />
    <rect x="40" y="35" width="25" height="2" fill="#94a3b8" />
    <rect x="40" y="40" width="50" height="40" fill="#f8fafc" rx="0.5" />
  </svg>
);

const ClassicPreview = () => (
  <svg viewBox="0 0 100 140" className="w-full h-full bg-white shadow-sm" preserveAspectRatio="none">
    <rect x="30" y="10" width="40" height="3" fill="currentColor" className="text-slate-800" />
    <line x1="20" y="20" x2="80" y2="20" stroke="#cbd5e1" strokeWidth="0.5" />
    <rect x="10" y="28" width="80" height="2" fill="#e2e8f0" />
    <rect x="10" y="32" width="80" height="15" fill="#f8fafc" rx="0.5" />
    <rect x="10" y="55" width="80" height="2" fill="#e2e8f0" />
    <rect x="10" y="60" width="35" height="30" fill="#f8fafc" rx="0.5" />
    <rect x="55" y="60" width="35" height="30" fill="#f8fafc" rx="0.5" />
  </svg>
);

const ElegantPreview = () => (
  <svg viewBox="0 0 100 140" className="w-full h-full bg-white shadow-sm" preserveAspectRatio="none">
    <line x1="0" y="5" x2="100" y2="5" stroke="currentColor" className="text-stone-700" strokeWidth="1" />
    <rect x="10" y="10" width="40" height="3" fill="#44403c" />
    <rect x="70" y="10" width="20" height="5" fill="#d6d3d1" rx="0.5" />
    <rect x="10" y="25" width="60" height="30" fill="#f5f5f4" rx="0.5" />
    <rect x="75" y="25" width="15" height="60" fill="#e7e5e4" rx="0.5" />
    <rect x="10" y="60" width="60" height="30" fill="#f5f5f4" rx="0.5" />
  </svg>
);

const AtsPreview = () => (
  <svg viewBox="0 0 100 140" className="w-full h-full bg-white shadow-sm" preserveAspectRatio="none">
    <rect x="10" y="10" width="30" height="3" fill="black" />
    <rect x="10" y="15" width="80" height="1" fill="black" />
    <rect x="10" y="20" width="80" height="10" fill="#f3f4f6" />
    <rect x="10" y="35" width="80" height="1" fill="black" />
    <rect x="10" y="40" width="80" height="20" fill="#f3f4f6" />
    <rect x="10" y="65" width="80" height="1" fill="black" />
  </svg>
);

const TEMPLATES: { id: TemplateId; name: string; component: React.FC }[] = [
  { id: 'modern', name: 'Modern', component: ModernPreview },
  { id: 'classic', name: 'Classic', component: ClassicPreview },
  { id: 'elegant', name: 'Elegant', component: ElegantPreview },
  { id: 'ats-simple', name: 'ATS Scan', component: AtsPreview },
];

const ResumeForm: React.FC<Props> = ({ data, onChange, onUpload, isUploading, isPremium, onPremiumCheck, onUndo, onRedo, canUndo, canRedo }) => {
  const [openSection, setOpenSection] = useState<string>('personal');
  const [loadingField, setLoadingField] = useState<string | null>(null);
  const [draggedItemIndex, setDraggedItemIndex] = useState<number | null>(null);
  const [hoveredTemplate, setHoveredTemplate] = useState<TemplateId | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Custom Templates State
  const [customTemplates, setCustomTemplates] = useState<CustomTemplate[]>([]);
  const [isSavingTemplate, setIsSavingTemplate] = useState(false);
  const [newTemplateName, setNewTemplateName] = useState('');

  // Fresher Wizard State
  const [showFresherWizard, setShowFresherWizard] = useState(false);
  const [fresherDegree, setFresherDegree] = useState('');
  const [fresherField, setFresherField] = useState('');
  const [isGeneratingFresher, setIsGeneratingFresher] = useState(false);

  // Keyboard shortcuts for undo/redo
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Check for Ctrl+Z or Cmd+Z
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
           onRedo();
        } else {
           onUndo();
        }
      }
      // Support Ctrl+Y for Redo on Windows
      if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
          e.preventDefault();
          onRedo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onUndo, onRedo]);

  // Load Custom Templates on mount
  useEffect(() => {
      try {
          const saved = localStorage.getItem('custom_templates');
          if (saved) {
              setCustomTemplates(JSON.parse(saved));
          }
      } catch (e) {
          console.error("Failed to load custom templates", e);
      }
  }, []);

  const toggleSection = (section: string) => {
    setOpenSection(openSection === section ? '' : section);
  };

  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedItemIndex(index);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", index.toString());
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (index: number) => {
    if (draggedItemIndex === null) return;
    if (draggedItemIndex === index) return;
    
    const newOrder = [...data.sectionOrder];
    const draggedItem = newOrder[draggedItemIndex];
    newOrder.splice(draggedItemIndex, 1);
    newOrder.splice(index, 0, draggedItem);
    onChange({ ...data, sectionOrder: newOrder });
    setDraggedItemIndex(null);
  };

  const handleToggleSectionVisibility = (sectionId: string, isVisible: boolean) => {
    if (isVisible) {
        // Add to order if not present
        if (!data.sectionOrder.includes(sectionId)) {
            onChange({ ...data, sectionOrder: [...data.sectionOrder, sectionId] });
        }
    } else {
        // Remove from order
        onChange({ ...data, sectionOrder: data.sectionOrder.filter(id => id !== sectionId) });
    }
  };

  // Custom Template Handlers
  const handleSaveTemplate = () => {
    if (!newTemplateName.trim()) return;
    
    const newTemplate: CustomTemplate = {
        id: Math.random().toString(36).substr(2, 9),
        name: newTemplateName.trim(),
        baseTemplateId: data.templateId,
        themeColor: data.themeColor,
        sectionOrder: [...data.sectionOrder]
    };

    const updated = [...customTemplates, newTemplate];
    setCustomTemplates(updated);
    localStorage.setItem('custom_templates', JSON.stringify(updated));
    setNewTemplateName('');
    setIsSavingTemplate(false);
    alert(`Template "${newTemplate.name}" saved!`);
  };

  const handleApplyCustomTemplate = (template: CustomTemplate) => {
      onChange({
          ...data,
          templateId: template.baseTemplateId,
          themeColor: template.themeColor,
          sectionOrder: template.sectionOrder
      });
  };

  const handleDeleteCustomTemplate = (e: React.MouseEvent, id: string) => {
      e.stopPropagation();
      if (window.confirm("Delete this custom template?")) {
          const updated = customTemplates.filter(t => t.id !== id);
          setCustomTemplates(updated);
          localStorage.setItem('custom_templates', JSON.stringify(updated));
      }
  };

  const handleSearchSelect = (target: typeof SEARCH_TARGETS[0]) => {
    if (target.section) {
        setOpenSection(target.section);
    }
    setSearchQuery(''); // Clear search
    // Wait for state update/render
    setTimeout(() => {
        const el = document.getElementById(target.id) || document.getElementById(target.section || '');
        if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            // Optional: Flash effect
            el.classList.add('ring-2', 'ring-blue-500');
            setTimeout(() => el.classList.remove('ring-2', 'ring-blue-500'), 1000);
        }
    }, 100);
  };

  const handleChange = (field: keyof ResumeData, value: any) => {
    onChange({ ...data, [field]: value });
  };

  const handleExperienceChange = (id: string, field: keyof Experience, value: any) => {
    const newExperience = data.experience.map(exp => 
      exp.id === id ? { ...exp, [field]: value } : exp
    );
    onChange({ ...data, experience: newExperience });
  };

  const handleEducationChange = (id: string, field: keyof Education, value: any) => {
    const newEducation = data.education.map(edu => 
      edu.id === id ? { ...edu, [field]: value } : edu
    );
    onChange({ ...data, education: newEducation });
  };

  const handleSkillChange = (id: string, field: keyof Skill, value: any) => {
    const newSkills = data.skills.map(skill => 
      skill.id === id ? { ...skill, [field]: value } : skill
    );
    onChange({ ...data, skills: newSkills });
  };

  const addExperience = () => {
    const newExp: Experience = {
      id: Math.random().toString(36).substr(2, 9),
      company: '',
      position: '',
      startDate: '',
      endDate: '',
      current: false,
      description: ''
    };
    onChange({ ...data, experience: [newExp, ...data.experience] });
    setOpenSection('experience');
  };

  const addEducation = () => {
    const newEdu: Education = {
      id: Math.random().toString(36).substr(2, 9),
      school: '',
      degree: '',
      field: '',
      graduationDate: ''
    };
    onChange({ ...data, education: [newEdu, ...data.education] });
    setOpenSection('education');
  };

  const addSkill = () => {
    const newSkill: Skill = {
      id: Math.random().toString(36).substr(2, 9),
      name: '',
      level: 'Intermediate'
    };
    onChange({ ...data, skills: [...data.skills, newSkill] });
    setOpenSection('skills');
  };

  const deleteItem = (section: 'experience' | 'education' | 'skills', id: string) => {
    if (section === 'experience') {
        onChange({ ...data, experience: data.experience.filter(e => e.id !== id) });
    } else if (section === 'education') {
        onChange({ ...data, education: data.education.filter(e => e.id !== id) });
    } else {
        onChange({ ...data, skills: data.skills.filter(s => s.id !== id) });
    }
  };

  // --- AI Handlers ---

  const handleGenerateSummary = async () => {
    if (!isPremium) { onPremiumCheck(); return; }
    
    // Check if we have at least some data to work with (Experience OR Education/Skills for freshers)
    const hasData = data.experience.length > 0 || data.skills.length > 0 || (data.isFresher && data.education.length > 0);

    if (!hasData) {
        alert("Please add at least one experience, education, or skill first.");
        return;
    }
    setLoadingField('summary');
    try {
        if (data.isFresher) {
            // Fresher / Student Logic
            const latestEducation = data.education[0];
            const degree = latestEducation?.degree || "Student";
            const field = latestEducation?.field || "General Studies";
            const skills = data.skills.map(s => s.name).join(', ');
            
            // For freshers, experience is often academic projects
            const projects = data.experience.map(e => `${e.position} (${e.company}): ${e.description}`).join('; ');
            
            const objective = await generateFresherObjective(degree, field, skills, projects);
            if (objective) {
                onChange({ ...data, summary: objective });
            } else {
                alert("AI could not generate objective. Please check your inputs.");
            }
        } else {
            // Experienced Professional Logic
            const history = data.experience.map(e => `${e.position} at ${e.company}`).join(', ');
            const skills = data.skills.map(s => s.name).join(', ');
            const years = data.experience.length > 2 ? "Experienced" : "Early Career";
            
            const summary = await generateProfessionalSummary(history, years, skills);
            if (summary) {
                onChange({ ...data, summary });
            } else {
                alert("AI could not generate summary. Please check your inputs.");
            }
        }
    } catch (e) {
        console.error(e);
        alert("AI generation failed. Please try again.");
    } finally {
        setLoadingField(null);
    }
  };

  const handleOptimizeDescription = async (id: string, desc: string, role: string) => {
    if (!isPremium) { onPremiumCheck(); return; }
    if (!role) {
        alert("Please enter a Role/Job Title first.");
        return;
    }
    
    setLoadingField(`desc-${id}`);
    try {
        const optimized = await optimizeJobDescription(desc, role);
        handleExperienceChange(id, 'description', optimized);
    } catch (e) {
        console.error(e);
        alert("Could not optimize description. Please try again.");
    } finally {
        setLoadingField(null);
    }
  };

  const handleSuggestSkills = async () => {
    if (!isPremium) { onPremiumCheck(); return; }
    const role = data.experience[0]?.position || "Professional";
    setLoadingField('skills');
    try {
        const context = JSON.stringify(data.experience);
        const suggestions = await suggestSkills(role, context);
        if (suggestions && suggestions.length > 0) {
            const newSkills = suggestions.map((name: string) => ({
                id: Math.random().toString(36).substr(2, 9),
                name,
                level: 'Expert' as const
            }));
            // Filter duplicates
            const existingNames = new Set(data.skills.map(s => s.name.toLowerCase()));
            const uniqueNew = newSkills.filter((s: Skill) => !existingNames.has(s.name.toLowerCase()));
            onChange({ ...data, skills: [...data.skills, ...uniqueNew] });
        } else {
            alert("AI could not find relevant skills. Try adding more experience details.");
        }
    } catch (e) {
        console.error(e);
        alert("Skill suggestion failed. Please try again.");
    } finally {
        setLoadingField(null);
    }
  };

  const handleFresherWizard = async () => {
      if (!isPremium) {
          onPremiumCheck();
          return;
      }
      if (!fresherDegree.trim() || !fresherField.trim()) {
          alert("Please enter both your Degree and Field of Study.");
          return;
      }

      setIsGeneratingFresher(true);
      try {
          const result = await generateFresherProfile(fresherDegree, fresherField);
          
          // Transform Projects to Experience
          const newExperience: Experience[] = (result.projects || []).map((p: any) => ({
              id: Math.random().toString(36).substr(2, 9),
              company: p.title || "Academic Project",
              position: p.role || "Student Researcher",
              startDate: new Date().getFullYear().toString(),
              endDate: "Present",
              current: false,
              description: p.description || ""
          }));

          // Transform Skills
          const newSkills: Skill[] = (result.skills || []).map((s: string) => ({
              id: Math.random().toString(36).substr(2, 9),
              name: s,
              level: 'Intermediate'
          }));

          onChange({
              ...data,
              isFresher: true,
              summary: result.summary || data.summary,
              experience: [...newExperience, ...data.experience], // Prepend new projects
              skills: [...newSkills, ...data.skills] // Prepend new skills
          });
          
          setShowFresherWizard(false);
          alert("Success! We've populated your resume with a professional objective, relevant academic projects, and skills.");
      } catch (error) {
          console.error(error);
          alert("Failed to generate fresher profile. Please try again.");
      } finally {
          setIsGeneratingFresher(false);
      }
  };

  // --- Render Sections ---

  const renderPersonal = () => (
    <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Full Name</label>
                <input 
                    type="text" 
                    value={data.fullName}
                    onChange={(e) => handleChange('fullName', e.target.value)}
                    className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none text-lg font-semibold text-slate-900 dark:text-white transition-all"
                    placeholder="e.g. Jane Doe"
                />
            </div>
            <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Role Title</label>
                <input 
                    type="text" 
                    value={data.role}
                    onChange={(e) => handleChange('role', e.target.value)}
                    className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none text-slate-700 dark:text-slate-300"
                    placeholder="e.g. Software Engineer"
                />
            </div>
        </div>

        {/* Divider */}
        <div className="h-px bg-slate-100 dark:bg-slate-800 my-2"></div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Email</label>
                <input type="email" value={data.email} onChange={(e) => handleChange('email', e.target.value)} className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:border-blue-500 outline-none dark:text-white" placeholder="jane@example.com" />
            </div>
            <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Phone</label>
                <input type="tel" value={data.phone} onChange={(e) => handleChange('phone', e.target.value)} className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:border-blue-500 outline-none dark:text-white" placeholder="+1 555 000 0000" />
            </div>
            <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Location</label>
                <input type="text" value={data.location} onChange={(e) => handleChange('location', e.target.value)} className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:border-blue-500 outline-none dark:text-white" placeholder="City, Country" />
            </div>
            <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">LinkedIn</label>
                <input type="text" value={data.linkedin} onChange={(e) => handleChange('linkedin', e.target.value)} className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:border-blue-500 outline-none dark:text-white" placeholder="linkedin.com/in/..." />
            </div>
            <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Website</label>
                <input type="text" value={data.website} onChange={(e) => handleChange('website', e.target.value)} className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:border-blue-500 outline-none dark:text-white" placeholder="yourportfolio.com" />
            </div>
        </div>
        
        <div className="space-y-2 pt-2" id="summary-area">
            <div className="flex items-center gap-2 mb-2">
                 <input 
                    type="checkbox" 
                    id="isFresher" 
                    checked={data.isFresher} 
                    onChange={(e) => handleChange('isFresher', e.target.checked)}
                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 h-4 w-4"
                />
                <label htmlFor="isFresher" className="text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer select-none">
                    I am a Student / Fresher (Optimizes AI for early career)
                </label>
            </div>
            <div className="flex justify-between items-end">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">
                    {data.isFresher ? "Career Objective" : "Professional Summary"}
                </label>
                <button 
                    onClick={handleGenerateSummary}
                    disabled={loadingField === 'summary'}
                    className="flex items-center gap-1.5 text-xs font-bold text-purple-600 bg-purple-50 dark:bg-purple-900/20 px-3 py-1.5 rounded-full hover:bg-purple-100 dark:hover:bg-purple-900/40 transition-colors disabled:opacity-50"
                >
                    {!isPremium && <LockIcon className="w-3 h-3" />}
                    <SparklesIcon className="w-3 h-3" />
                    {loadingField === 'summary' ? 'Writing...' : (data.isFresher ? 'Auto-Write Objective' : 'Auto-Write Summary')}
                </button>
            </div>
            <textarea 
                value={data.summary}
                onChange={(e) => handleChange('summary', e.target.value)}
                rows={4}
                className="w-full p-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm leading-relaxed focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 outline-none resize-y dark:text-white"
                placeholder={data.isFresher ? "Briefly state your career goals and what you bring to the table..." : "Briefly describe your professional background and key achievements..."}
            />
        </div>
    </div>
  );

  const renderExperience = () => (
    <div className="space-y-6">
        {data.experience.map((exp, i) => (
            <div key={exp.id} className="relative group/card bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700/50 p-5 hover:border-blue-300 dark:hover:border-blue-700 transition-colors">
                <button 
                    onClick={() => deleteItem('experience', exp.id)}
                    className="absolute top-4 right-4 text-slate-400 hover:text-red-500 p-2 rounded-full hover:bg-red-50 dark:hover:bg-red-900/20 transition-all opacity-0 group-hover/card:opacity-100"
                >
                    <TrashIcon className="w-4 h-4" />
                </button>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 pr-8">
                    <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Role</label>
                        <input 
                            value={exp.position}
                            onChange={(e) => handleExperienceChange(exp.id, 'position', e.target.value)}
                            className="w-full p-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-semibold focus:border-blue-500 outline-none dark:text-white"
                            placeholder="Job Title"
                        />
                    </div>
                    <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Company</label>
                        <input 
                            value={exp.company}
                            onChange={(e) => handleExperienceChange(exp.id, 'company', e.target.value)}
                            className="w-full p-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:border-blue-500 outline-none dark:text-white"
                            placeholder="Company Name"
                        />
                    </div>
                    <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Start Date</label>
                        <input 
                            type="text"
                            value={exp.startDate}
                            onChange={(e) => handleExperienceChange(exp.id, 'startDate', e.target.value)}
                            className="w-full p-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:border-blue-500 outline-none dark:text-white"
                            placeholder="MM/YYYY"
                        />
                    </div>
                    <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">End Date</label>
                        <div className="flex items-center gap-3">
                            <input 
                                type="text"
                                value={exp.current ? 'Present' : exp.endDate}
                                onChange={(e) => handleExperienceChange(exp.id, 'endDate', e.target.value)}
                                disabled={exp.current}
                                className="flex-1 p-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:border-blue-500 outline-none disabled:bg-slate-100 dark:disabled:bg-slate-900 disabled:text-slate-400 dark:text-white"
                                placeholder="MM/YYYY"
                            />
                            <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-600 dark:text-slate-400 select-none">
                                <input 
                                    type="checkbox" 
                                    checked={exp.current} 
                                    onChange={(e) => handleExperienceChange(exp.id, 'current', e.target.checked)}
                                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                                />
                                Current
                            </label>
                        </div>
                    </div>
                </div>

                <div className="space-y-2">
                    <div className="flex justify-between items-end">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Description (Bullets)</label>
                        <button 
                            onClick={() => handleOptimizeDescription(exp.id, exp.description, exp.position)}
                            disabled={loadingField === `desc-${exp.id}`}
                            className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 px-2 py-1 rounded hover:bg-emerald-100 dark:hover:bg-emerald-900/40 transition-colors disabled:opacity-50"
                        >
                            {!isPremium && <LockIcon className="w-2.5 h-2.5" />}
                            <SparklesIcon className="w-2.5 h-2.5" />
                            {loadingField === `desc-${exp.id}` ? 'Improving...' : (exp.description ? 'Improve' : 'Generate')}
                        </button>
                    </div>
                    <textarea 
                        value={exp.description}
                        onChange={(e) => handleExperienceChange(exp.id, 'description', e.target.value)}
                        rows={5}
                        className="w-full p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:border-blue-500 outline-none resize-y dark:text-white leading-relaxed"
                        placeholder="• Achieved X by doing Y..."
                    />
                </div>
            </div>
        ))}
        <button onClick={addExperience} className="w-full py-3 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl text-slate-500 dark:text-slate-400 font-bold hover:border-blue-400 hover:text-blue-500 transition-colors flex items-center justify-center gap-2 text-sm">
            <PlusIcon className="w-4 h-4" /> Add Experience / Project
        </button>
    </div>
  );

  const renderEducation = () => (
    <div className="space-y-6">
        {data.education.map((edu, i) => (
            <div key={edu.id} className="relative group/card bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700/50 p-5 hover:border-blue-300 dark:hover:border-blue-700 transition-colors">
                <button 
                    onClick={() => deleteItem('education', edu.id)}
                    className="absolute top-4 right-4 text-slate-400 hover:text-red-500 p-2 rounded-full hover:bg-red-50 dark:hover:bg-red-900/20 transition-all opacity-0 group-hover/card:opacity-100"
                >
                    <TrashIcon className="w-4 h-4" />
                </button>

                <div className="grid grid-cols-1 gap-4 mb-0">
                    <div className="space-y-1">
                         <label className="text-[10px] font-bold text-slate-400 uppercase">School / University</label>
                         <input 
                            value={edu.school}
                            onChange={(e) => handleEducationChange(edu.id, 'school', e.target.value)}
                            className="w-full p-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-semibold focus:border-blue-500 outline-none dark:text-white"
                            placeholder="University Name"
                         />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-400 uppercase">Degree</label>
                            <input 
                                value={edu.degree}
                                onChange={(e) => handleEducationChange(edu.id, 'degree', e.target.value)}
                                className="w-full p-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:border-blue-500 outline-none dark:text-white"
                                placeholder="B.Sc, MA, etc"
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-400 uppercase">Field of Study</label>
                            <input 
                                value={edu.field}
                                onChange={(e) => handleEducationChange(edu.id, 'field', e.target.value)}
                                className="w-full p-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:border-blue-500 outline-none dark:text-white"
                                placeholder="Computer Science"
                            />
                        </div>
                    </div>
                    <div className="space-y-1">
                         <label className="text-[10px] font-bold text-slate-400 uppercase">Graduation Date</label>
                         <input 
                            value={edu.graduationDate}
                            onChange={(e) => handleEducationChange(edu.id, 'graduationDate', e.target.value)}
                            className="w-full p-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:border-blue-500 outline-none dark:text-white"
                            placeholder="YYYY or Expected 2025"
                         />
                    </div>
                </div>
            </div>
        ))}
        <button onClick={addEducation} className="w-full py-3 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl text-slate-500 dark:text-slate-400 font-bold hover:border-blue-400 hover:text-blue-500 transition-colors flex items-center justify-center gap-2 text-sm">
            <PlusIcon className="w-4 h-4" /> Add Education
        </button>
    </div>
  );

  const renderSkills = () => (
    <div className="space-y-6">
        {/* Pro Tip Box */}
        <div className="bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900 rounded-lg p-3 flex gap-3 text-xs text-blue-700 dark:text-blue-300 mb-2">
            <SparklesIcon className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <div>
                <span className="font-bold block mb-0.5">Pro Tip: Categorize your skills</span>
                <span>Instead of "Java", "Python", try: <span className="font-mono bg-white dark:bg-slate-800 px-1 rounded">Languages: Java, Python</span></span>
            </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
             {data.skills.map(skill => (
                 <div key={skill.id} className="group flex items-center bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg pl-3 pr-2 py-1.5 focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-transparent">
                     <input 
                        value={skill.name}
                        onChange={(e) => handleSkillChange(skill.id, 'name', e.target.value)}
                        className="bg-transparent border-none outline-none text-sm font-medium w-full min-w-[120px] dark:text-white"
                        placeholder="Category: Skill1, Skill2"
                     />
                     <button onClick={() => deleteItem('skills', skill.id)} className="text-slate-400 hover:text-red-500 ml-2 p-1">
                         <TrashIcon className="w-3.5 h-3.5" />
                     </button>
                 </div>
             ))}
        </div>
        
        <div className="flex gap-2">
            <button onClick={addSkill} className="flex-1 py-3 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl text-slate-500 dark:text-slate-400 font-bold hover:border-blue-400 hover:text-blue-500 transition-colors flex items-center justify-center gap-2 text-sm">
                <PlusIcon className="w-4 h-4" /> Add Custom Skill
            </button>
            <button 
                onClick={handleSuggestSkills}
                disabled={loadingField === 'skills'}
                className="flex-1 py-3 bg-purple-50 dark:bg-purple-900/10 border-2 border-purple-100 dark:border-purple-900/30 rounded-xl text-purple-600 dark:text-purple-300 font-bold hover:bg-purple-100 dark:hover:bg-purple-900/20 transition-colors flex items-center justify-center gap-2 text-sm disabled:opacity-50"
            >
                {!isPremium && <LockIcon className="w-3 h-3" />}
                <SparklesIcon className="w-4 h-4" />
                {loadingField === 'skills' ? 'Analyzing...' : 'AI Suggest Skills'}
            </button>
        </div>
    </div>
  );

  const getSectionTitle = (id: string) => {
    switch (id) {
      case 'personal': return "Personal Information";
      case 'experience': return data.isFresher ? "Projects & Internships" : "Experience";
      case 'education': return "Education";
      case 'skills': return "Skills";
      default: return "";
    }
  };

  const getSectionContent = (id: string) => {
    switch (id) {
      case 'personal': return renderPersonal();
      case 'experience': return renderExperience();
      case 'education': return renderEducation();
      case 'skills': return renderSkills();
      default: return null;
    }
  };

  return (
    <div className="pb-20 relative">
      
      {/* Search Bar & Undo/Redo */}
      <div className="sticky top-0 z-30 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md p-4 border-b border-slate-100 dark:border-slate-800 flex gap-2">
         <div className="relative flex-1">
             <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
             <input 
                 type="text" 
                 placeholder="Jump to section..." 
                 value={searchQuery}
                 onChange={(e) => setSearchQuery(e.target.value)}
                 className="w-full pl-9 pr-4 py-2 bg-slate-100 dark:bg-slate-800 border-none rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none dark:text-white"
             />
             {/* Dropdown */}
             {searchQuery && (
                 <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-800 rounded-lg shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden max-h-60 overflow-y-auto">
                     {SEARCH_TARGETS.filter(t => t.label.toLowerCase().includes(searchQuery.toLowerCase())).map((t, i) => (
                         <button 
                            key={i}
                            onClick={() => handleSearchSelect(t)}
                            className="w-full text-left px-4 py-3 text-sm hover:bg-slate-50 dark:hover:bg-slate-700/50 text-slate-700 dark:text-slate-300 border-b border-slate-50 dark:border-slate-800 last:border-0"
                         >
                            {t.label}
                         </button>
                     ))}
                     {SEARCH_TARGETS.filter(t => t.label.toLowerCase().includes(searchQuery.toLowerCase())).length === 0 && (
                         <div className="px-4 py-3 text-sm text-slate-400 italic">No sections found</div>
                     )}
                 </div>
             )}
         </div>

         {/* Undo/Redo Controls */}
         <div className="flex bg-slate-100 dark:bg-slate-800 rounded-lg p-0.5 border border-slate-200 dark:border-slate-700">
             <button 
                 onClick={onUndo} 
                 disabled={!canUndo}
                 className="p-2 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 hover:shadow-sm rounded-md transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                 title="Undo (Ctrl+Z)"
             >
                 <ArrowUturnLeftIcon className="w-4 h-4" />
             </button>
             <button 
                 onClick={onRedo} 
                 disabled={!canRedo}
                 className="p-2 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 hover:shadow-sm rounded-md transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                 title="Redo (Ctrl+Y)"
             >
                 <ArrowUturnRightIcon className="w-4 h-4" />
             </button>
         </div>
      </div>

      {/* --- Import / Upload Section --- */}
      <div className="p-6 pb-2" id="import-section">
        <div 
          onClick={() => fileInputRef.current?.click()}
          className={`relative border-2 border-dashed rounded-xl p-4 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${isUploading ? 'bg-blue-50 border-blue-400' : 'border-slate-300 hover:border-blue-400 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800'}`}
        >
            <input ref={fileInputRef} type="file" accept=".pdf" className="hidden" onChange={(e) => { if(e.target.files?.[0]) onUpload(e.target.files[0]) }} />
            <CloudArrowUpIcon className={`w-6 h-6 mb-2 ${isUploading ? 'text-blue-500 animate-bounce' : 'text-slate-400'}`} />
            <span className="text-sm font-bold text-slate-600 dark:text-slate-300">
                {isUploading ? 'Analyzing Resume...' : 'Import from PDF'}
            </span>
            {!isUploading && <span className="text-xs text-slate-400 mt-1">Auto-fill data from existing CV</span>}
        </div>
      </div>

      {/* --- Fresher Wizard Section --- */}
      <div className="px-6 mb-6" id="fresher-section">
        <button 
            onClick={() => setShowFresherWizard(!showFresherWizard)}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-3 rounded-xl font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-between group"
        >
            <div className="flex items-center gap-2">
                <SparklesIcon className="w-4 h-4 text-yellow-300" />
                <span>Student / Fresher Wizard</span>
            </div>
            <ChevronDownIcon className={`w-4 h-4 transition-transform ${showFresherWizard ? 'rotate-180' : ''}`} />
        </button>
        
        {showFresherWizard && (
            <div className="mt-3 bg-blue-50 dark:bg-slate-800/50 border border-blue-100 dark:border-slate-700 rounded-xl p-5 animate-in slide-in-from-top-2">
                <h4 className="font-bold text-slate-800 dark:text-white text-sm mb-2">Auto-Generate Profile</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Enter your degree details and our AI will create a professional summary, generate relevant skills, and add academic projects as experience.</p>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                    <input 
                        type="text" 
                        value={fresherDegree}
                        onChange={(e) => setFresherDegree(e.target.value)}
                        className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-sm focus:border-blue-500 outline-none dark:bg-slate-900 dark:text-white"
                        placeholder="Degree (e.g. B.Tech CS)"
                    />
                    <input 
                        type="text" 
                        value={fresherField}
                        onChange={(e) => setFresherField(e.target.value)}
                        className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-sm focus:border-blue-500 outline-none dark:bg-slate-900 dark:text-white"
                        placeholder="Field (e.g. Web Dev)"
                    />
                </div>
                
                <button 
                    onClick={handleFresherWizard}
                    disabled={isGeneratingFresher}
                    className="w-full bg-slate-900 dark:bg-blue-600 text-white py-2.5 rounded-lg font-bold text-sm shadow-sm hover:opacity-90 transition-all flex items-center justify-center gap-2 disabled:opacity-70"
                >
                    {isGeneratingFresher ? (
                        <>Generating...</>
                    ) : (
                        <>
                            {!isPremium && <LockIcon className="w-3 h-3 text-yellow-400" />}
                            Auto-Populate Resume
                        </>
                    )}
                </button>
            </div>
        )}
      </div>

      {/* --- Design Template Selector --- */}
      <div className="px-6 mb-8" id="design-section">
        <h3 className="font-bold text-slate-800 dark:text-white mb-3 text-sm uppercase tracking-wider flex items-center justify-between">
            <span>Design & Templates</span>
            <button 
                onClick={() => setIsSavingTemplate(!isSavingTemplate)} 
                className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-2 py-1 rounded font-bold hover:bg-blue-200 transition-colors"
            >
                {isSavingTemplate ? 'Cancel Save' : '+ Save Current Design'}
            </button>
        </h3>

        {/* Save Template Form */}
        {isSavingTemplate && (
            <div className="mb-4 bg-slate-50 dark:bg-slate-800 p-3 rounded-lg border border-slate-200 dark:border-slate-700 animate-in slide-in-from-top-2">
                <div className="flex gap-2">
                    <input 
                        type="text" 
                        value={newTemplateName}
                        onChange={(e) => setNewTemplateName(e.target.value)}
                        placeholder="Name your template (e.g. 'Red Modern')"
                        className="flex-1 p-2 text-sm rounded border border-slate-200 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                    />
                    <button 
                        onClick={handleSaveTemplate}
                        disabled={!newTemplateName.trim()}
                        className="bg-blue-600 text-white px-4 py-2 rounded text-sm font-bold hover:bg-blue-700 disabled:opacity-50"
                    >
                        Save
                    </button>
                </div>
            </div>
        )}

        <div className="space-y-4">
            {/* Standard Templates */}
            <div>
                 <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">Standard Templates</h4>
                 <div className="grid grid-cols-4 gap-3">
                    {TEMPLATES.map(t => (
                        <button 
                            key={t.id}
                            onClick={() => onChange({ ...data, templateId: t.id })}
                            onMouseEnter={() => setHoveredTemplate(t.id)}
                            onMouseLeave={() => setHoveredTemplate(null)}
                            className={`relative group rounded-lg overflow-hidden transition-all duration-300 aspect-[1/1.4] ${data.templateId === t.id ? 'ring-2 ring-blue-600 scale-105 shadow-md' : 'border border-slate-200 dark:border-slate-700 hover:border-blue-400'}`}
                        >
                            <div className={`w-full h-full transition-transform duration-500 ${hoveredTemplate === t.id ? 'scale-110' : 'scale-100'}`}>
                                <t.component />
                            </div>
                            {data.templateId === t.id && (
                                <div className="absolute inset-0 bg-blue-900/10 flex items-center justify-center">
                                    <CheckCircleIcon className="w-6 h-6 text-blue-600 bg-white rounded-full" />
                                </div>
                            )}
                            <div className="absolute bottom-0 inset-x-0 bg-white/90 dark:bg-slate-900/90 text-[10px] font-bold text-center py-1 truncate px-1">
                                {t.name}
                            </div>
                        </button>
                    ))}
                </div>
            </div>

            {/* Custom Templates */}
            {customTemplates.length > 0 && (
                <div>
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">Your Saved Templates</h4>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                        {customTemplates.map(t => (
                            <div 
                                key={t.id}
                                onClick={() => handleApplyCustomTemplate(t)}
                                className="group relative bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-3 hover:border-blue-400 cursor-pointer shadow-sm"
                            >
                                <div className="flex items-center justify-between mb-2">
                                    <div className="w-4 h-4 rounded-full border border-slate-200" style={{ backgroundColor: t.themeColor }}></div>
                                    <button 
                                        onClick={(e) => handleDeleteCustomTemplate(e, t.id)}
                                        className="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                        <TrashIcon className="w-3 h-3" />
                                    </button>
                                </div>
                                <div className="text-sm font-bold text-slate-700 dark:text-slate-200 truncate">{t.name}</div>
                                <div className="text-[10px] text-slate-500 capitalize">{t.baseTemplateId.replace('-', ' ')}</div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
        
        {/* Color Picker Section */}
        <div className="mt-6">
             <div className="flex items-center justify-between mb-2">
                 <h3 className="font-bold text-slate-800 dark:text-white text-sm uppercase tracking-wider">Accent Color</h3>
                 <span className="text-[10px] font-mono text-slate-400 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">{data.themeColor}</span>
             </div>
             
             <div className="flex flex-wrap gap-2 items-center">
                {/* Custom Picker */}
                <label 
                    className={`group relative w-8 h-8 rounded-full flex items-center justify-center cursor-pointer overflow-hidden transition-all ${!THEME_COLORS.some(c => c.hex.toLowerCase() === data.themeColor.toLowerCase()) ? 'ring-2 ring-blue-500 ring-offset-2 dark:ring-offset-slate-900 scale-110' : 'hover:scale-110 border border-slate-200 dark:border-slate-700'}`}
                    title="Custom Color"
                >
                    {/* Rainbow background */}
                    <div className="absolute inset-0 bg-[conic-gradient(from_180deg_at_50%_50%,#FF0000_0deg,#00FF00_120deg,#0000FF_240deg,#FF0000_360deg)]" />
                    {/* Inner white circle */}
                    <div className="absolute inset-0.5 bg-white dark:bg-slate-900 rounded-full" />
                    {/* Selected color dot */}
                    <div className="absolute inset-1.5 rounded-full shadow-sm" style={{ backgroundColor: data.themeColor }} />
                    
                    <input 
                        type="color" 
                        value={data.themeColor}
                        onChange={(e) => onChange({...data, themeColor: e.target.value})}
                        className="opacity-0 w-full h-full cursor-pointer absolute inset-0 z-10"
                    />
                </label>
                
                <div className="w-px h-6 bg-slate-200 dark:bg-slate-700 mx-1"></div>

                {THEME_COLORS.map(c => (
                    <button
                        key={c.hex}
                        onClick={() => onChange({...data, themeColor: c.hex})}
                        className={`w-8 h-8 rounded-full flex-shrink-0 transition-all ${data.themeColor.toLowerCase() === c.hex.toLowerCase() ? 'ring-2 ring-blue-500 ring-offset-2 dark:ring-offset-slate-900 scale-110' : 'hover:scale-110 hover:shadow-md ring-1 ring-black/5 dark:ring-white/10'}`}
                        style={{ backgroundColor: c.hex }}
                        title={c.name}
                    />
                ))}
             </div>
        </div>
      </div>

      {/* --- Sections Visibility Control --- */}
      <div className="px-6 mb-4">
          <h3 className="font-bold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider mb-2">Visible Sections</h3>
          <div className="flex flex-wrap gap-3">
              {OPTIONAL_SECTIONS.map(sec => {
                  const isVisible = data.sectionOrder.includes(sec);
                  return (
                      <button
                        key={sec}
                        onClick={() => handleToggleSectionVisibility(sec, !isVisible)}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all flex items-center gap-2 ${
                            isVisible 
                            ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-300 border-blue-200 dark:border-blue-800' 
                            : 'bg-slate-50 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700 grayscale'
                        }`}
                      >
                          <EyeIcon className={`w-3 h-3 ${!isVisible ? 'opacity-50' : ''}`} />
                          <span className="capitalize">{sec}</span>
                      </button>
                  )
              })}
          </div>
      </div>

      {/* --- Sections --- */}
      <div className="px-4">
        {/* Personal Section Always Visible */}
        <Section
            id="personal"
            title="Personal Information"
            isOpen={openSection === 'personal'}
            onToggle={() => toggleSection('personal')}
            draggable={false}
        >
            {renderPersonal()}
        </Section>

        {/* Dynamic Sections */}
        {data.sectionOrder.filter(id => id !== 'personal').map((sectionId, index) => (
          <Section
            key={sectionId}
            id={sectionId}
            title={getSectionTitle(sectionId)}
            isOpen={openSection === sectionId}
            onToggle={() => toggleSection(sectionId)}
            draggable
            onDragStart={(e) => handleDragStart(e, index)}
            onDragOver={(e) => handleDragOver(e, index)}
            onDrop={() => handleDrop(index)}
          >
            {getSectionContent(sectionId)}
          </Section>
        ))}
      </div>
    </div>
  );
};

export default ResumeForm;
