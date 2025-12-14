
import { AdminUser, AdminRole, AuditLog, ContactMessage, JobPosting } from '../types';

// --- INITIAL DATA ---
const INITIAL_USERS = [
    { id: '1', username: 'admin', password: 'password123', roleId: 'super_admin', email: 'admin@evaloai.com', status: 'active', lastLogin: new Date().toISOString() },
    { id: '2', username: 'editor_sarah', password: 'password123', roleId: 'editor', email: 'sarah@evaloai.com', status: 'active', lastLogin: new Date(Date.now() - 86400000).toISOString() }
];

const INITIAL_ROLES = [
    { id: 'super_admin', name: 'Super Admin', description: 'Full system access', permissions: ['view_dashboard', 'manage_users', 'manage_roles', 'view_audit_logs', 'edit_jobs', 'delete_jobs'] },
    { id: 'editor', name: 'Content Editor', description: 'Can manage job postings', permissions: ['view_dashboard', 'edit_jobs'] },
    { id: 'viewer', name: 'Viewer', description: 'Read-only access', permissions: ['view_dashboard'] },
];

const INITIAL_LOGS = [
    { id: 'log_init', timestamp: new Date().toISOString(), userId: 'system', username: 'System', action: 'INIT', resource: 'client', status: 'success', ip: '127.0.0.1', details: 'Local database initialized' }
];

// --- STORAGE KEYS ---
const KEYS = {
    USERS: 'evalo_db_users',
    ROLES: 'evalo_db_roles',
    LOGS: 'evalo_db_logs',
    MESSAGES: 'evalo_db_messages',
    APPLICATIONS: 'evalo_db_applications'
};

// --- HELPER ---
const getStorage = (key: string, initial: any) => {
    try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : initial;
    } catch {
        return initial;
    }
};

const setStorage = (key: string, data: any) => {
    localStorage.setItem(key, JSON.stringify(data));
};

const addLog = (action: string, details: string, userId = 'user', username = 'User') => {
    const logs = getStorage(KEYS.LOGS, INITIAL_LOGS);
    const newLog = {
        id: `log_${Date.now()}`,
        timestamp: new Date().toISOString(),
        userId,
        username,
        action,
        resource: 'client',
        status: 'success',
        ip: 'local',
        details
    };
    setStorage(KEYS.LOGS, [newLog, ...logs].slice(0, 100)); // Keep last 100
};

// --- EXPORTS ---

export const MockBackend = {
    // Applications
    getApplications: (): JobPosting[] => {
        return getStorage(KEYS.APPLICATIONS, []);
    },
    
    addApplication: (app: JobPosting) => {
        const apps = getStorage(KEYS.APPLICATIONS, []);
        // Check for duplicate
        if (!apps.some((a: any) => a.id === app.id)) {
            const newApp = { ...app, appliedDate: new Date().toISOString(), status: 'Applied' };
            setStorage(KEYS.APPLICATIONS, [newApp, ...apps]);
            addLog('APPLY', `Applied to ${app.jobTitle} at ${app.companyName}`);
            return newApp;
        }
        return app;
    },

    // Users
    getUsers: () => getStorage(KEYS.USERS, INITIAL_USERS),
    
    addUser: (user: any) => {
        const users = getStorage(KEYS.USERS, INITIAL_USERS);
        const newUser = { ...user, id: Date.now().toString(), lastLogin: new Date().toISOString(), status: 'active' };
        setStorage(KEYS.USERS, [...users, newUser]);
        addLog('CREATE_USER', `Created user ${user.username}`, 'admin', 'Admin');
        return newUser;
    },

    deleteUser: (id: string) => {
        const users = getStorage(KEYS.USERS, INITIAL_USERS);
        setStorage(KEYS.USERS, users.filter((u: any) => u.id !== id));
        addLog('DELETE_USER', `Deleted user ${id}`, 'admin', 'Admin');
    },

    toggleUserStatus: (id: string) => {
        const users = getStorage(KEYS.USERS, INITIAL_USERS);
        const updated = users.map((u: any) => u.id === id ? { ...u, status: u.status === 'active' ? 'suspended' : 'active' } : u);
        setStorage(KEYS.USERS, updated);
    },

    // Roles & Logs
    getRoles: () => getStorage(KEYS.ROLES, INITIAL_ROLES),
    getLogs: () => getStorage(KEYS.LOGS, INITIAL_LOGS),

    // Messages
    getMessages: () => getStorage(KEYS.MESSAGES, []),
    
    addMessage: (msg: any) => {
        const messages = getStorage(KEYS.MESSAGES, []);
        const newMsg = { ...msg, id: Date.now().toString(), timestamp: new Date().toISOString(), status: 'unread' };
        setStorage(KEYS.MESSAGES, [newMsg, ...messages]);
        return newMsg;
    }
};
