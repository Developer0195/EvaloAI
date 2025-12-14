
import React, { useState, useEffect } from 'react';
import { XIcon, CheckCircleIcon, LightningIcon, UploadIcon, FileTextIcon } from './icons';
import { JobPosting, UserProfile } from '../types';

interface EasyApplyModalProps {
    isOpen: boolean;
    onClose: () => void;
    job: JobPosting | null;
    userProfile: UserProfile | null;
    onUpdateProfile: (profile: UserProfile) => void;
    onSubmit: (data: { profile: UserProfile; file: File | null }) => void;
}

const EasyApplyModal: React.FC<EasyApplyModalProps> = ({ isOpen, onClose, job, userProfile, onUpdateProfile, onSubmit }) => {
    const [step, setStep] = useState<'profile' | 'review' | 'success'>('profile');
    const [formData, setFormData] = useState<UserProfile>({
        name: '',
        email: '',
        phone: '',
        resume: ''
    });
    const [resumeFile, setResumeFile] = useState<File | null>(null);
    const [showConfirmDialog, setShowConfirmDialog] = useState(false);
    const [isDragging, setIsDragging] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setShowConfirmDialog(false); // Reset on open
            // Ensure we have a complete profile with resume to skip step
            if (userProfile && userProfile.name && userProfile.email && userProfile.resume && userProfile.resume.trim() !== '') {
                setFormData(userProfile);
                setStep('review');
            } else {
                if (userProfile) setFormData(userProfile); // Pre-fill partial data if exists
                setStep('profile');
            }
        }
    }, [isOpen, userProfile]);

    const handleProfileSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onUpdateProfile(formData);
        setStep('review');
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setResumeFile(file);
            setFormData({ ...formData, resume: file.name });
        }
    };

    const handleDragEnter = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (!isDragging) setIsDragging(true);
    };
    
    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
             const file = e.dataTransfer.files[0];
             setResumeFile(file);
             setFormData({ ...formData, resume: file.name });
        }
    };

    const handleSubmitApplication = () => {
        setShowConfirmDialog(false);
        setStep('success');
        setTimeout(() => {
            onSubmit({ profile: formData, file: resumeFile });
            onClose();
            setStep('profile');
        }, 2000);
    };

    if (!isOpen || !job) return null;

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
                <div className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" onClick={onClose}></div>
                <span className="hidden sm:inline-block sm:align-middle sm:h-screen">&#8203;</span>
                
                <div className="relative inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg w-full">
                    {/* Confirmation Overlay */}
                    {showConfirmDialog && (
                        <div className="absolute inset-0 z-20 bg-white/95 backdrop-blur-sm flex items-center justify-center p-6 animate-in fade-in duration-200">
                            <div className="text-center w-full">
                                <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-blue-50 mb-6">
                                    <LightningIcon className="h-8 w-8 text-blue-600" />
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 mb-2">Confirm Application</h3>
                                <p className="text-sm text-gray-500 mb-8">
                                    Are you sure you want to submit your application for <br/>
                                    <span className="font-semibold text-gray-900">{job.jobTitle}</span> at <span className="font-semibold text-gray-900">{job.companyName}</span>?
                                </p>
                                <div className="grid grid-cols-2 gap-3">
                                    <button 
                                        onClick={() => setShowConfirmDialog(false)}
                                        className="w-full inline-flex justify-center rounded-lg border border-gray-300 px-4 py-2.5 bg-white text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                                    >
                                        Cancel
                                    </button>
                                    <button 
                                        onClick={handleSubmitApplication}
                                        className="w-full inline-flex justify-center rounded-lg border border-transparent px-4 py-2.5 bg-blue-600 text-sm font-semibold text-white hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                                    >
                                        Confirm
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="bg-blue-600 px-4 py-3 sm:px-6 flex justify-between items-center">
                        <h3 className="text-lg leading-6 font-medium text-white flex items-center gap-2">
                            <LightningIcon className="h-5 w-5 text-yellow-300" />
                            Easy Apply for {job.jobTitle}
                        </h3>
                        <button onClick={onClose} className="text-blue-200 hover:text-white transition-colors">
                            <XIcon />
                        </button>
                    </div>

                    <div className="px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                        {step === 'profile' && (
                             <form id="profile-form" onSubmit={handleProfileSubmit}>
                                <p className="text-sm text-gray-500 mb-4">Please complete your profile to proceed with the application.</p>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Full Name</label>
                                        <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"/>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Email</label>
                                        <input required type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"/>
                                    </div>
                                     <div>
                                        <label className="block text-sm font-medium text-gray-700">Phone</label>
                                        <input required type="tel" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"/>
                                    </div>
                                    <div>
                                         <label className="block text-sm font-medium text-gray-700">Resume</label>
                                         <div 
                                            className={`mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-dashed rounded-md relative transition-all group ${
                                                isDragging 
                                                    ? 'border-blue-500 bg-blue-50' 
                                                    : formData.resume ? 'border-blue-200 bg-blue-50/30' : 'border-gray-300 hover:bg-gray-50'
                                            }`}
                                            onDragEnter={handleDragEnter}
                                            onDragLeave={handleDragLeave}
                                            onDragOver={handleDragOver}
                                            onDrop={handleDrop}
                                         >
                                            <input 
                                                type="file" 
                                                id="resume-upload"
                                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                                accept=".pdf,.doc,.docx"
                                                onChange={handleFileChange}
                                            />
                                            {formData.resume ? (
                                                <div className="w-full relative z-20 pointer-events-none">
                                                    <div className="flex items-center gap-3 bg-white p-3 rounded-xl border border-blue-100 shadow-sm mx-auto max-w-sm">
                                                        <div className="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0 text-blue-600">
                                                            <FileTextIcon className="h-6 w-6" />
                                                        </div>
                                                        <div className="flex-1 min-w-0 text-left">
                                                            <p className="text-sm font-medium text-gray-900 truncate" title={formData.resume}>{formData.resume}</p>
                                                            <p className="text-xs text-gray-500">
                                                                {resumeFile 
                                                                    ? `${(resumeFile.size / 1024 / 1024).toFixed(2)} MB • ${resumeFile.name.split('.').pop()?.toUpperCase()}`
                                                                    : 'Uploaded Document'}
                                                            </p>
                                                        </div>
                                                        <button 
                                                            type="button"
                                                            onClick={(e) => {
                                                                e.preventDefault();
                                                                e.stopPropagation();
                                                                setResumeFile(null);
                                                                setFormData({...formData, resume: ''});
                                                            }}
                                                            className="pointer-events-auto p-1.5 rounded-full hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors"
                                                            aria-label="Remove file"
                                                        >
                                                            <XIcon className="h-5 w-5" />
                                                        </button>
                                                    </div>
                                                    <p className="mt-2 text-xs text-blue-600 font-medium">Click area to replace</p>
                                                </div>
                                            ) : (
                                                <div className="space-y-1 text-center pointer-events-none">
                                                    <UploadIcon className={`mx-auto h-12 w-12 transition-colors ${isDragging ? 'text-blue-600' : 'text-gray-400 group-hover:text-blue-500'}`} />
                                                    <div className="text-sm text-gray-600">
                                                        <span className="font-medium text-blue-600 hover:text-blue-500">
                                                            Upload a file
                                                        </span>
                                                        <span className="pl-1">or drag and drop</span>
                                                    </div>
                                                    <p className="text-xs text-gray-500">
                                                        PDF, DOC, DOCX up to 10MB
                                                    </p>
                                                </div>
                                            )}
                                         </div>
                                    </div>
                                </div>
                             </form>
                        )}

                        {step === 'review' && (
                            <div className="animate-in fade-in duration-300">
                                <div className="bg-green-50 border border-green-200 rounded-md p-4 mb-4">
                                    <div className="flex">
                                        <div className="flex-shrink-0">
                                            <CheckCircleIcon className="h-5 w-5 text-green-400"/>
                                        </div>
                                        <div className="ml-3">
                                            <h3 className="text-sm font-medium text-green-800">Profile Ready</h3>
                                            <div className="mt-2 text-sm text-green-700">
                                                <p><strong>Name:</strong> {formData.name}</p>
                                                <p><strong>Email:</strong> {formData.email}</p>
                                                <p><strong>Resume:</strong> {formData.resume}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <p className="text-gray-600 text-sm mb-2">Add a note to the hiring manager (Optional)</p>
                                <textarea className="w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition-shadow" rows={3} placeholder="I am very interested in this role because..."></textarea>
                            </div>
                        )}

                        {step === 'success' && (
                            <div className="text-center py-8 animate-in zoom-in duration-300">
                                <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100">
                                    <CheckCircleIcon className="h-6 w-6 text-green-600" />
                                </div>
                                <h3 className="mt-2 text-lg font-medium text-gray-900">Application Sent!</h3>
                                <p className="mt-1 text-sm text-gray-500">Good luck! The employer will contact you soon.</p>
                            </div>
                        )}
                    </div>

                    <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                        {step === 'profile' && (
                            <button type="submit" form="profile-form" className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none sm:ml-3 sm:w-auto sm:text-sm transition-colors">
                                Save & Continue
                            </button>
                        )}
                        {step === 'review' && (
                            <button onClick={() => setShowConfirmDialog(true)} className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none sm:ml-3 sm:w-auto sm:text-sm transition-colors">
                                Submit Application
                            </button>
                        )}
                        {step !== 'success' && (
                             <button onClick={onClose} className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm transition-colors">
                                Cancel
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EasyApplyModal;
