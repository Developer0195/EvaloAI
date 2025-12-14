
import React, { useState, useMemo } from 'react';
import { 
    CheckCircleIcon, PlusIcon, TrashIcon, SearchIcon, 
    GlobeIcon, BriefcaseIcon, CheckIcon, XIcon, LinkIcon
} from './icons';

export interface PlatformConfig {
    id: string;
    name: string;
    isEnabled: boolean;
    isCustom?: boolean;
    baseUrl?: string;
}

interface SettingsScreenProps {
    platforms: PlatformConfig[];
    onTogglePlatform: (id: string) => void;
    onAddCustomPlatform: (name: string, url: string) => void;
    onDeleteCustomPlatform: (id: string) => void;
}

const SettingsScreen: React.FC<SettingsScreenProps> = ({ 
    platforms, 
    onTogglePlatform, 
    onAddCustomPlatform, 
    onDeleteCustomPlatform 
}) => {
    const [isAdding, setIsAdding] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [newPlatformName, setNewPlatformName] = useState('');
    const [newPlatformUrl, setNewPlatformUrl] = useState('');

    const activePlatforms = useMemo(() => {
        return platforms.filter(p => p.isEnabled && p.name.toLowerCase().includes(searchTerm.toLowerCase()));
    }, [platforms, searchTerm]);

    const availablePlatforms = useMemo(() => {
        return platforms.filter(p => !p.isEnabled && p.name.toLowerCase().includes(searchTerm.toLowerCase()));
    }, [platforms, searchTerm]);

    const handleAdd = (e: React.FormEvent) => {
        e.preventDefault();
        if (newPlatformName) {
            onAddCustomPlatform(newPlatformName, newPlatformUrl);
            setNewPlatformName('');
            setNewPlatformUrl('');
            setIsAdding(false);
        }
    };

    const getIconColor = (name: string) => {
        const colors = [
            'bg-blue-100 text-blue-600',
            'bg-purple-100 text-purple-600', 
            'bg-pink-100 text-pink-600',
            'bg-emerald-100 text-emerald-600',
            'bg-amber-100 text-amber-600',
            'bg-indigo-100 text-indigo-600',
            'bg-cyan-100 text-cyan-600',
            'bg-rose-100 text-rose-600'
        ];
        let hash = 0;
        for (let i = 0; i < name.length; i++) {
            hash = name.charCodeAt(i) + ((hash << 5) - hash);
        }
        return colors[Math.abs(hash) % colors.length];
    };

    const renderCard = (platform: PlatformConfig, isActive: boolean) => (
        <div 
            key={platform.id}
            className={`group relative flex flex-col p-5 bg-white rounded-2xl border transition-all duration-200 ${
                isActive
                ? 'border-blue-200 shadow-md shadow-blue-50/50 hover:shadow-lg' 
                : 'border-gray-200 shadow-sm opacity-70 hover:opacity-100 hover:border-gray-300'
            }`}
        >
            <div className="flex items-start justify-between mb-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${getIconColor(platform.name)} transition-transform group-hover:scale-110 duration-300 shadow-sm`}>
                    {platform.isCustom ? (
                        <LinkIcon className="w-6 h-6" />
                    ) : platform.name.toLowerCase().includes('linkedin') ? (
                        <span className="font-bold text-xl">in</span>
                    ) : (
                        <span className="font-bold text-lg capitalize">{platform.name.substring(0, 2)}</span>
                    )}
                </div>
                
                <div className="flex gap-2">
                    {platform.isCustom && (
                        <button 
                            onClick={() => onDeleteCustomPlatform(platform.id)}
                            className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                            title="Remove Integration"
                        >
                            <TrashIcon className="w-4 h-4" />
                        </button>
                    )}
                    <button
                        onClick={() => onTogglePlatform(platform.id)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                            isActive ? 'bg-blue-600' : 'bg-gray-200'
                        }`}
                    >
                        <span className={`inline-block h-4 w-4 transform bg-white rounded-full transition-transform duration-200 shadow-sm ${
                            isActive ? 'translate-x-6' : 'translate-x-1'
                        }`} />
                    </button>
                </div>
            </div>

            <div className="mt-auto">
                <h3 className={`font-bold text-base ${isActive ? 'text-gray-900' : 'text-gray-500'}`}>
                    {platform.name}
                </h3>
                <p className="text-[10px] font-medium text-gray-400 mt-1 flex items-center gap-1.5 uppercase tracking-wider">
                    {isActive ? (
                        <>
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                            Active Source
                        </>
                    ) : (
                        <>
                            <span className="w-1.5 h-1.5 rounded-full bg-gray-300"></span>
                            Disabled
                        </>
                    )}
                </p>
                {platform.baseUrl && (
                    <div className="mt-3 pt-3 border-t border-gray-100 flex items-center gap-1 text-xs text-gray-400 truncate">
                        <GlobeIcon className="w-3 h-3 flex-shrink-0" />
                        <span className="truncate">{platform.baseUrl}</span>
                    </div>
                )}
            </div>
        </div>
    );

    return (
        <div className="min-h-full bg-gray-50/50 pb-20">
            {/* Header */}
            <div className="bg-white border-b border-gray-200 sticky top-0 z-20 shadow-sm">
                <div className="max-w-6xl mx-auto px-6 py-8">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                        <div>
                            <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 tracking-tight mb-2">
                                Platform Integrations
                            </h1>
                            <p className="text-gray-500 text-sm max-w-xl">
                                Centralize your job search. Connect external job boards or enable directory platforms to aggregate listings in one feed.
                            </p>
                        </div>
                        <div className="flex items-center gap-3 w-full md:w-auto">
                            <div className="relative flex-grow md:flex-grow-0">
                                <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search directory..."
                                    className="w-full md:w-64 pl-9 pr-4 py-2.5 bg-gray-100 border-transparent focus:bg-white border focus:border-blue-500 rounded-xl text-sm transition-all outline-none"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                            <button 
                                onClick={() => setIsAdding(true)}
                                className="flex items-center gap-2 bg-gray-900 hover:bg-gray-800 text-white px-4 py-2.5 rounded-xl font-bold text-sm shadow-lg transition-all hover:-translate-y-0.5 whitespace-nowrap"
                            >
                                <PlusIcon className="w-4 h-4" />
                                <span>Attach URL</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-6 py-8 space-y-12">
                
                {/* Active Integrations */}
                <section>
                    <div className="flex items-center gap-3 mb-6">
                        <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wider">
                            Active Connections
                        </h2>
                        <span className="bg-blue-100 text-blue-700 text-xs font-bold px-2 py-0.5 rounded-full">
                            {activePlatforms.length}
                        </span>
                    </div>
                    {activePlatforms.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                            {activePlatforms.map(p => renderCard(p, true))}
                        </div>
                    ) : (
                        <div className="text-center py-10 bg-white rounded-2xl border border-dashed border-gray-300">
                            <BriefcaseIcon className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                            <p className="text-gray-500 text-sm">No active platforms. Enable some below.</p>
                        </div>
                    )}
                </section>

                {/* Available Directory */}
                <section>
                    <div className="flex items-center gap-3 mb-6 border-t border-gray-200 pt-8">
                        <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wider">
                            Available Directory
                        </h2>
                        <span className="bg-gray-100 text-gray-500 text-xs font-bold px-2 py-0.5 rounded-full">
                            {availablePlatforms.length}
                        </span>
                    </div>
                    {availablePlatforms.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 opacity-90">
                            {availablePlatforms.map(p => renderCard(p, false))}
                        </div>
                    ) : (
                        <p className="text-gray-400 text-sm italic">All available platforms are active.</p>
                    )}
                </section>
            </div>

            {/* Modal Overlay for Adding Custom Link */}
            {isAdding && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                            <div>
                                <h3 className="font-bold text-lg text-gray-900">Attach Custom Source</h3>
                                <p className="text-xs text-gray-500">Add any job board URL to your search feed.</p>
                            </div>
                            <button onClick={() => setIsAdding(false)} className="text-gray-400 hover:text-gray-600 bg-white p-1 rounded-full border border-gray-200 hover:border-gray-300 transition-colors">
                                <XIcon className="w-5 h-5" />
                            </button>
                        </div>
                        
                        <form onSubmit={handleAdd} className="p-6 space-y-6">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Platform Name</label>
                                <input 
                                    autoFocus
                                    type="text" 
                                    value={newPlatformName}
                                    onChange={e => setNewPlatformName(e.target.value)}
                                    placeholder="e.g. Company Careers Page"
                                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-shadow text-sm font-medium"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Website URL</label>
                                <div className="relative">
                                    <GlobeIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                    <input 
                                        type="text" 
                                        value={newPlatformUrl}
                                        onChange={e => setNewPlatformUrl(e.target.value)}
                                        placeholder="https://careers.google.com"
                                        className="w-full pl-10 p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-shadow text-sm font-medium"
                                    />
                                </div>
                                <div className="mt-3 bg-blue-50 p-3 rounded-lg flex gap-3 text-xs text-blue-700">
                                    <CheckCircleIcon className="w-4 h-4 flex-shrink-0 mt-0.5" />
                                    <p>Our AI will automatically crawl this URL for job listings matching your profile criteria.</p>
                                </div>
                            </div>

                            <div className="pt-2 flex gap-3">
                                <button 
                                    type="button"
                                    onClick={() => setIsAdding(false)}
                                    className="flex-1 py-3 font-bold text-gray-600 bg-white border border-gray-200 hover:bg-gray-50 rounded-xl transition-colors"
                                >
                                    Cancel
                                </button>
                                <button 
                                    type="submit"
                                    disabled={!newPlatformName || !newPlatformUrl}
                                    className="flex-1 py-3 font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-lg shadow-blue-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    <LinkIcon className="w-4 h-4" />
                                    Attach Platform
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SettingsScreen;
