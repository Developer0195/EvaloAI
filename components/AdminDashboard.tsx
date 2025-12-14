
import React, { useState, useEffect } from 'react';
import { AdminUser, AdminRole, AuditLog, Permission, ContactMessage } from '../types';
import { LockIcon, UserIcon, ShieldCheckIcon, EyeIcon, AlertTriangleIcon, CheckCircleIcon, RefreshIcon, BriefcaseIcon, FileTextIcon, MicrophoneIcon, InboxIcon, PlusIcon, TrashIcon, XIcon } from './icons';
import { MockBackend } from '../services/mockBackend';

const ANALYTICS_STATIC = {
    weeklyActivity: [45, 67, 52, 89, 102, 76, 94] 
};

interface AdminDashboardProps {
    onClose: () => void;
}

const KPICard = ({ title, value, change, icon: Icon, color }: { title: string, value: string | number, change: string, icon: any, color: string }) => {
    const colorClasses: Record<string, string> = {
        blue: 'bg-blue-100 text-blue-600',
        emerald: 'bg-emerald-100 text-emerald-600',
        purple: 'bg-purple-100 text-purple-600',
        orange: 'bg-orange-100 text-orange-600',
    };

    return (
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex items-start justify-between hover:shadow-md transition-shadow">
            <div>
                <p className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1">{title}</p>
                <h3 className="text-2xl font-extrabold text-gray-900">{value}</h3>
                <div className="flex items-center gap-1 mt-2 text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full w-fit">
                    <span>↑ {change}</span>
                    <span className="text-gray-400">vs last week</span>
                </div>
            </div>
            <div className={`p-3 rounded-lg ${colorClasses[color]}`}>
                <Icon className="w-6 h-6" />
            </div>
        </div>
    );
};

const AdminDashboard: React.FC<AdminDashboardProps> = ({ onClose }) => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [currentUser, setCurrentUser] = useState<AdminUser | null>(null);
    const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'roles' | 'audit' | 'messages'>('overview');
    
    const [loginUsername, setLoginUsername] = useState('');
    const [loginPassword, setLoginPassword] = useState('');
    const [loginError, setLoginError] = useState('');

    const [users, setUsers] = useState<AdminUser[]>([]);
    const [roles, setRoles] = useState<AdminRole[]>([]);
    const [logs, setLogs] = useState<AuditLog[]>([]);
    const [messages, setMessages] = useState<ContactMessage[]>([]);
    const [loading, setLoading] = useState(false);

    const [showAddUser, setShowAddUser] = useState(false);
    const [newUserForm, setNewUserForm] = useState({ username: '', email: '', roleId: 'editor', password: 'password123' });

    useEffect(() => {
        const token = localStorage.getItem('admin_token');
        if (token) {
            const allUsers = MockBackend.getUsers();
            const user = allUsers.find((u: any) => u.username === token);
            if (user) {
                setCurrentUser(user);
                setIsAuthenticated(true);
                loadData();
            }
        }
    }, []);

    const loadData = () => {
        setLoading(true);
        setTimeout(() => {
            const loadedUsers = MockBackend.getUsers();
            const loadedRoles = MockBackend.getRoles();
            const loadedLogs = MockBackend.getLogs();
            const loadedMessages = MockBackend.getMessages();

            const transformedUsers = loadedUsers.map((u: any) => ({
                ...u,
                roleName: loadedRoles.find((r: any) => r.id === u.roleId)?.name || 'Unknown'
            }));

            setUsers(transformedUsers);
            setRoles(loadedRoles);
            setLogs(loadedLogs);
            setMessages(loadedMessages);
            setLoading(false);
        }, 300); // Simulate subtle delay
    };

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        setLoginError('');
        
        const allUsers = MockBackend.getUsers();
        const user = allUsers.find((u: any) => u.username === loginUsername && u.password === loginPassword);

        if (user) {
            if (user.status !== 'active') {
                setLoginError('Account suspended');
                return;
            }
            localStorage.setItem('admin_token', user.username);
            setCurrentUser(user);
            setIsAuthenticated(true);
            loadData();
        } else {
            setLoginError('Invalid credentials');
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('admin_token');
        setIsAuthenticated(false);
        setCurrentUser(null);
        setLoginUsername('');
        setLoginPassword('');
    };

    const handleToggleUserStatus = (userId: string) => {
        if (userId === '1') {
            alert("Cannot suspend the root Admin.");
            return;
        }
        MockBackend.toggleUserStatus(userId);
        loadData();
    };

    const handleDeleteUser = (userId: string) => {
        if (userId === '1') {
            alert("Cannot delete the root Admin.");
            return;
        }
        if (confirm("Are you sure you want to delete this user?")) {
            MockBackend.deleteUser(userId);
            loadData();
        }
    };

    const handleCreateUser = (e: React.FormEvent) => {
        e.preventDefault();
        MockBackend.addUser(newUserForm);
        setShowAddUser(false);
        setNewUserForm({ username: '', email: '', roleId: 'editor', password: 'password123' });
        loadData();
    };

    if (!isAuthenticated) {
        return (
            <div className="fixed inset-0 z-50 bg-slate-900 flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 to-indigo-600"></div>
                    <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">&times;</button>
                    
                    <div className="text-center mb-8">
                        <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
                            <LockIcon className="w-8 h-8 text-blue-600" />
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900">Admin Portal</h2>
                        <p className="text-gray-500 text-sm mt-1">Local Secure Access</p>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-4">
                        <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Username</label>
                            <input 
                                type="text" 
                                value={loginUsername}
                                onChange={e => setLoginUsername(e.target.value)}
                                className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                placeholder="Enter admin username"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Password</label>
                            <input 
                                type="password" 
                                value={loginPassword}
                                onChange={e => setLoginPassword(e.target.value)}
                                className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                placeholder="••••••••"
                            />
                        </div>
                        {loginError && (
                            <div className="text-red-500 text-sm bg-red-50 p-3 rounded-lg flex items-center gap-2">
                                <AlertTriangleIcon className="w-4 h-4" />
                                {loginError}
                            </div>
                        )}
                        <button type="submit" className="w-full bg-blue-900 text-white font-bold py-3 rounded-lg hover:bg-blue-800 transition-colors shadow-lg">
                            Authenticate
                        </button>
                    </form>
                    <div className="mt-6 text-center">
                        <p className="text-xs text-gray-400">Default: admin / password123</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 z-50 bg-slate-100 flex flex-col font-sans">
            <div className="bg-slate-900 text-white h-16 flex items-center justify-between px-6 shadow-md shrink-0">
                <div className="flex items-center gap-3">
                    <ShieldCheckIcon className="w-6 h-6 text-emerald-400" />
                    <span className="font-bold text-lg tracking-wide">EvaloAI <span className="text-slate-400 font-normal">| Admin Console</span></span>
                </div>
                <div className="flex items-center gap-4">
                    <span className="text-sm text-slate-400">Logged in as <span className="text-white font-bold">{currentUser?.username}</span></span>
                    <button onClick={handleLogout} className="text-xs bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded transition-colors">Logout</button>
                    <button onClick={onClose} className="text-xs bg-red-600 hover:bg-red-700 px-3 py-1.5 rounded transition-colors">Exit</button>
                </div>
            </div>

            <div className="flex flex-1 overflow-hidden">
                <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
                    <nav className="p-4 space-y-1">
                        <button onClick={() => setActiveTab('overview')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'overview' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'}`}><EyeIcon className="w-5 h-5" /> Overview</button>
                        <button onClick={() => setActiveTab('messages')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'messages' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'}`}><InboxIcon className="w-5 h-5" /> Messages</button>
                        <button onClick={() => setActiveTab('users')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'users' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'}`}><UserIcon className="w-5 h-5" /> User Management</button>
                        <button onClick={() => setActiveTab('roles')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'roles' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'}`}><LockIcon className="w-5 h-5" /> Roles & Permissions</button>
                        <button onClick={() => setActiveTab('audit')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'audit' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'}`}><ShieldCheckIcon className="w-5 h-5" /> Audit Logs</button>
                    </nav>
                </div>

                <div className="flex-1 overflow-y-auto p-8 relative">
                    {loading && (
                        <div className="flex items-center justify-center h-32 absolute inset-0 bg-white/50 z-10">
                            <RefreshIcon className="w-6 h-6 text-blue-500 animate-spin" />
                        </div>
                    )}

                    {!loading && activeTab === 'overview' && (
                        <div className="space-y-8 animate-in fade-in duration-300">
                            <div className="flex justify-between items-end">
                                <div>
                                    <h2 className="text-2xl font-bold text-gray-900">Platform Overview</h2>
                                    <p className="text-gray-500 text-sm mt-1">Real-time performance metrics and activity tracking.</p>
                                </div>
                                <span className="text-xs text-gray-400 font-mono flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>System Operational</span>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                <KPICard title="Total Users" value={users.length + 12447} change="+12%" icon={UserIcon} color="blue" />
                                <KPICard title="Active Jobs" value="856" change="+5%" icon={BriefcaseIcon} color="emerald" />
                                <KPICard title="Applications" value="4,320" change="+24%" icon={FileTextIcon} color="purple" />
                                <KPICard title="Interviews" value="128" change="+8%" icon={MicrophoneIcon} color="orange" />
                            </div>
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                                    <div className="flex items-center justify-between mb-6"><h3 className="font-bold text-gray-900">Activity Volume</h3></div>
                                    <div className="flex items-end justify-between h-64 gap-2 sm:gap-4 px-2 sm:px-4">
                                        {ANALYTICS_STATIC.weeklyActivity.map((val, i) => (
                                            <div key={i} className="flex flex-col items-center gap-2 w-full group">
                                                <div className="relative w-full bg-blue-50 rounded-t-lg overflow-hidden h-full flex items-end">
                                                    <div className="w-full bg-blue-600 rounded-t-lg transition-all duration-1000 group-hover:bg-blue-500" style={{ height: `${(val / 120) * 100}%` }}></div>
                                                </div>
                                                <span className="text-[10px] sm:text-xs text-gray-500 font-medium uppercase">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i]}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div className="bg-white p-0 rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col max-h-[400px]">
                                    <div className="p-5 border-b border-gray-100 bg-gray-50/50"><h3 className="font-bold text-gray-900">Activity Feed</h3></div>
                                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                                        {logs.slice(0, 10).map((log, i) => (
                                            <div key={log.id} className="flex items-start gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors animate-in slide-in-from-right-4 duration-300">
                                                <div className={`p-2 rounded-lg shrink-0 ${log.status === 'success' ? 'bg-blue-100 text-blue-600' : 'bg-red-100 text-red-600'}`}><UserIcon className="w-4 h-4" /></div>
                                                <div className="min-w-0">
                                                    <p className="text-sm font-semibold text-gray-900 truncate">{log.action}</p>
                                                    <div className="flex items-center gap-2 text-xs text-gray-500"><span className="font-medium text-gray-700 truncate">{log.username}</span><span>•</span><span className="truncate max-w-[120px]">{log.details}</span></div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {!loading && activeTab === 'messages' && (
                        <div className="space-y-6 animate-in fade-in duration-300">
                            <h2 className="text-2xl font-bold text-gray-900">Contact Messages</h2>
                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                                {messages.length === 0 ? <div className="p-8 text-center text-gray-500">No messages.</div> : (
                                    <div className="divide-y divide-gray-100">
                                        {messages.map(msg => (
                                            <div key={msg.id} className="p-6 hover:bg-gray-50 transition-colors">
                                                <div className="flex justify-between items-start mb-2">
                                                    <div className="flex items-center gap-2"><span className="font-bold text-gray-900">{msg.name}</span><span className="text-sm text-gray-500">&lt;{msg.email}&gt;</span></div>
                                                    <span className="text-xs text-gray-400 font-mono">{new Date(msg.timestamp).toLocaleString()}</span>
                                                </div>
                                                <p className="text-gray-700 text-sm leading-relaxed mt-2 bg-gray-50 p-3 rounded-lg border border-gray-100">{msg.message}</p>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {!loading && activeTab === 'users' && (
                        <div className="space-y-6 animate-in fade-in duration-300">
                            <h2 className="text-2xl font-bold text-gray-900">User Management</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {users.map(user => (
                                    <div key={user.id} className={`bg-white p-6 rounded-xl border shadow-sm flex flex-col transition-all ${user.status === 'suspended' ? 'border-red-200 opacity-80' : 'border-gray-200'}`}>
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold text-lg uppercase">{user.username[0]}</div>
                                                <div><h3 className="font-bold text-gray-900">{user.username}</h3><p className="text-xs text-gray-500 truncate max-w-[150px]">{user.email}</p></div>
                                            </div>
                                            <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${user.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{user.status}</span>
                                        </div>
                                        <div className="space-y-2 mb-6">
                                            <div className="flex justify-between text-sm"><span className="text-gray-500">Role:</span><span className="font-medium text-gray-900">{(user as any).roleName}</span></div>
                                            <div className="flex justify-between text-sm"><span className="text-gray-500">Last Login:</span><span className="text-gray-900">{new Date(user.lastLogin).toLocaleDateString()}</span></div>
                                        </div>
                                        <div className="mt-auto pt-4 border-t border-gray-100 flex gap-2">
                                            <button onClick={() => handleToggleUserStatus(user.id)} className="flex-1 py-2 rounded font-medium text-sm transition-colors bg-amber-50 text-amber-700 hover:bg-amber-100">{user.status === 'active' ? 'Suspend' : 'Activate'}</button>
                                            <button onClick={() => handleDeleteUser(user.id)} className="flex-shrink-0 bg-gray-50 hover:bg-red-50 text-gray-400 hover:text-red-600 px-3 py-2 rounded transition-colors"><TrashIcon className="w-4 h-4" /></button>
                                        </div>
                                    </div>
                                ))}
                                <button onClick={() => setShowAddUser(true)} className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center p-6 text-gray-400 hover:border-blue-400 hover:text-blue-500 transition-all hover:bg-white min-h-[200px]">
                                    <div className="w-12 h-12 rounded-full bg-white border border-current flex items-center justify-center mb-3"><PlusIcon className="w-6 h-6" /></div>
                                    <span className="font-bold">Add Team Member</span>
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {showAddUser && (
                <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4 animate-in fade-in duration-200">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                            <h3 className="font-bold text-lg text-gray-900">Create New User</h3>
                            <button onClick={() => setShowAddUser(false)} className="text-gray-400 hover:text-gray-600"><XIcon /></button>
                        </div>
                        <form onSubmit={handleCreateUser} className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Username</label>
                                <input required type="text" className="w-full p-2 border rounded-lg" value={newUserForm.username} onChange={e => setNewUserForm({...newUserForm, username: e.target.value})} />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Email</label>
                                <input required type="email" className="w-full p-2 border rounded-lg" value={newUserForm.email} onChange={e => setNewUserForm({...newUserForm, email: e.target.value})} />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Role</label>
                                <select className="w-full p-2 border rounded-lg" value={newUserForm.roleId} onChange={e => setNewUserForm({...newUserForm, roleId: e.target.value})}>
                                    {roles.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                                </select>
                            </div>
                            <div className="pt-2 flex gap-3">
                                <button type="button" onClick={() => setShowAddUser(false)} className="flex-1 py-2 text-gray-600 hover:bg-gray-50 rounded-lg font-medium">Cancel</button>
                                <button type="submit" className="flex-1 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700">Create User</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
