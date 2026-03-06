import { useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { User, Download, Upload, RotateCcw, X, AlertTriangle, CheckCircle, Shield, Users, UserPlus, Trash2 } from 'lucide-react';
import clsx from 'clsx';
import SoftOrFooter from './SoftOrFooter';

export default function ProfileModal({ isOpen, onClose }) {
    const { user } = useContext(AuthContext);
    const [actionState, setActionState] = useState(null); // 'exporting' | 'importing' | 'resetting' | 'success' | 'error'
    const [statusMsg, setStatusMsg] = useState('');
    const [showResetConfirm, setShowResetConfirm] = useState(false);

    // Sub-users Management
    const [subUsers, setSubUsers] = useState([]);
    const [showAddUser, setShowAddUser] = useState(false);
    const [newUserForm, setNewUserForm] = useState({ name: '', email: '', password: '' });
    const [isManagingUsers, setIsManagingUsers] = useState(false);

    useEffect(() => {
        if (isOpen && user?.role === 'ADMIN') {
            fetchSubUsers();
        }
    }, [isOpen, user]);

    const fetchSubUsers = async () => {
        try {
            const res = await axios.get('/users');
            setSubUsers(res.data.filter(u => u.id !== user.id)); // Don't show self in the delete list
        } catch (error) {
            console.error("Failed to fetch sub-users", error);
        }
    };

    const handleAddUser = async (e) => {
        e.preventDefault();
        setActionState('loading');
        try {
            await axios.post('/users', newUserForm);
            setNewUserForm({ name: '', email: '', password: '' });
            setShowAddUser(false);
            setActionState('success');
            setStatusMsg('גבאי חדש נוסף בהצלחה!');
            fetchSubUsers();
        } catch (error) {
            setActionState('error');
            setStatusMsg(error.response?.data?.message || 'שגיאה בהוספת משתמש.');
        }
    };

    const handleDeleteUser = async (id) => {
        if (!window.confirm('האם אתה בטוח שברצונך למחוק משתמש זה?')) return;
        try {
            await axios.delete(`/users/${id}`);
            setActionState('success');
            setStatusMsg('המשתמש נמחק בהצלחה.');
            fetchSubUsers();
        } catch (error) {
            setActionState('error');
            setStatusMsg('שגיאה במחיקת משתמש.');
        }
    };

    if (!isOpen) return null;

    const handleExport = async () => {
        setActionState('exporting');
        try {
            const res = await axios.get('/data/export');
            const blob = new Blob([JSON.stringify(res.data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `backup_${user?.synagogueName || 'data'}_${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            setActionState('success');
            setStatusMsg('הנתונים יוצאו בהצלחה!');
        } catch (error) {
            console.error('Export failed', error);
            setActionState('error');
            setStatusMsg('ייצוא נכשל. נסו שוב.');
        }
    };

    const handleImport = () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        input.onchange = async (e) => {
            const file = e.target.files[0];
            if (!file) return;
            setActionState('importing');
            try {
                const text = await file.text();
                const json = JSON.parse(text);
                await axios.post('/data/import', json);
                setActionState('success');
                setStatusMsg('הנתונים נטענו בהצלחה! רענן את הדף לצפייה.');
            } catch (error) {
                console.error('Import failed', error);
                setActionState('error');
                setStatusMsg('טעינה נכשלה. וודאו שהקובץ תקין.');
            }
        };
        input.click();
    };

    const handleReset = async () => {
        setActionState('resetting');
        try {
            await axios.delete('/data/reset');
            setShowResetConfirm(false);
            setActionState('success');
            setStatusMsg('כל הנתונים אופסו בהצלחה. רענן את הדף.');
        } catch (error) {
            console.error('Reset failed', error);
            setActionState('error');
            setStatusMsg('איפוס נכשל. נסו שוב.');
        }
    };

    return (
        <div className="fixed inset-0 z-[60] w-screen overflow-y-auto backdrop-blur-md flex min-h-full items-center justify-center p-4">
            <div className="fixed inset-0 bg-black/60" onClick={onClose}></div>
            <div className="relative transform overflow-hidden rounded-2xl sm:rounded-3xl bg-zinc-900 border border-white/10 text-right shadow-2xl w-full sm:max-w-lg p-0 mx-2 sm:mx-0 pb-safe" dir="rtl">

                {/* Header */}
                <div className="bg-gradient-to-l from-indigo-600/20 to-purple-600/20 px-6 py-6 border-b border-white/10">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 rounded-2xl bg-indigo-500/20 ring-1 ring-indigo-500/30 flex items-center justify-center">
                                <User className="w-7 h-7 text-indigo-400" />
                            </div>
                            <div>
                                <h2 className="text-xl font-black text-white">{user?.name}</h2>
                                <p className="text-zinc-400 text-sm font-medium">{user?.email}</p>
                            </div>
                        </div>
                        <button onClick={onClose} className="p-2 rounded-xl text-zinc-500 hover:text-white hover:bg-zinc-800 transition-colors">
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Info */}
                <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between">
                    <div className="flex items-center gap-3 text-sm text-zinc-400">
                        <Shield className="w-4 h-4 text-indigo-400" />
                        <span>בית כנסת: <span className="text-white font-bold">{user?.synagogueName}</span></span>
                    </div>
                    {user?.role === 'ADMIN' && (
                        <div className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded ring-1 ring-emerald-500/20">
                            מנהל ראשי
                        </div>
                    )}
                </div>

                {/* Main Content Area */}
                <div className="max-h-[60vh] overflow-y-auto" style={{ scrollbarWidth: 'thin', scrollbarColor: '#333 transparent' }}>

                    {/* User Management Section (Admin Only) */}
                    {user?.role === 'ADMIN' && (
                        <div className="p-6 border-b border-white/5">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-sm font-bold text-zinc-500 flex items-center gap-2">
                                    <Users className="w-4 h-4" /> ניהול גבאים
                                </h3>
                                <button
                                    onClick={() => setShowAddUser(!showAddUser)}
                                    className="text-xs bg-indigo-500 text-white px-3 py-1.5 rounded-lg hover:bg-indigo-600 transition-colors flex items-center gap-1 font-bold"
                                >
                                    <UserPlus className="w-3 h-3" /> {showAddUser ? 'ביטול' : 'צור גבאי חדש'}
                                </button>
                            </div>

                            {showAddUser && (
                                <form onSubmit={handleAddUser} className="bg-zinc-800/50 p-4 rounded-2xl border border-white/5 mb-4 space-y-3">
                                    <input
                                        type="text"
                                        placeholder="שם מלא"
                                        required
                                        value={newUserForm.name}
                                        onChange={(e) => setNewUserForm({ ...newUserForm, name: e.target.value })}
                                        className="w-full bg-zinc-900 border border-white/10 rounded-xl px-4 py-2 text-sm text-white focus:ring-1 focus:ring-indigo-500 outline-none"
                                    />
                                    <input
                                        type="email"
                                        placeholder="כתובת אימייל"
                                        required
                                        value={newUserForm.email}
                                        onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })}
                                        className="w-full bg-zinc-900 border border-white/10 rounded-xl px-4 py-2 text-sm text-white focus:ring-1 focus:ring-indigo-500 outline-none"
                                    />
                                    <input
                                        type="password"
                                        placeholder="סיסמה התחלתית"
                                        required
                                        value={newUserForm.password}
                                        onChange={(e) => setNewUserForm({ ...newUserForm, password: e.target.value })}
                                        className="w-full bg-zinc-900 border border-white/10 rounded-xl px-4 py-2 text-sm text-white focus:ring-1 focus:ring-indigo-500 outline-none"
                                    />
                                    <button type="submit" className="w-full bg-indigo-600 text-white font-bold text-sm py-2 rounded-xl hover:bg-indigo-700 transition">
                                        הוסף משתמש
                                    </button>
                                </form>
                            )}

                            {subUsers.length > 0 ? (
                                <div className="space-y-2">
                                    {subUsers.map(subUser => (
                                        <div key={subUser.id} className="flex items-center justify-between p-3 rounded-xl bg-zinc-800/30 border border-white/5">
                                            <div>
                                                <div className="font-bold text-sm text-white">{subUser.name}</div>
                                                <div className="text-xs text-zinc-500">{subUser.email}</div>
                                            </div>
                                            <button
                                                onClick={() => handleDeleteUser(subUser.id)}
                                                className="p-2 text-zinc-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                                                title="מחק משתמש"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center text-zinc-500 text-xs py-2 bg-zinc-800/20 rounded-xl border border-white/5">
                                    אין גבאים נוספים מקושרים
                                </div>
                            )}
                        </div>
                    )}

                    {/* Actions */}
                    <div className="p-6 space-y-3">
                        <h3 className="text-sm font-bold text-zinc-500 mb-4">ניהול נתונים</h3>

                        {/* Export */}
                        <button
                            onClick={handleExport}
                            disabled={actionState === 'exporting'}
                            className="w-full flex items-center gap-4 p-4 rounded-2xl bg-zinc-800/50 border border-white/5 hover:bg-zinc-800 hover:border-indigo-500/30 transition-all group"
                        >
                            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                                <Download className="w-5 h-5 text-emerald-400" />
                            </div>
                            <div className="text-right">
                                <div className="font-bold text-white text-sm">ייצוא נתונים</div>
                                <div className="text-xs text-zinc-500">הורד גיבוי מלא של כל הנתונים כקובץ JSON</div>
                            </div>
                        </button>

                        {/* Import */}
                        <button
                            onClick={handleImport}
                            disabled={actionState === 'importing'}
                            className="w-full flex items-center gap-4 p-4 rounded-2xl bg-zinc-800/50 border border-white/5 hover:bg-zinc-800 hover:border-indigo-500/30 transition-all group"
                        >
                            <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                                <Upload className="w-5 h-5 text-blue-400" />
                            </div>
                            <div className="text-right">
                                <div className="font-bold text-white text-sm">טעינת גיבוי</div>
                                <div className="text-xs text-zinc-500">שחזר נתונים מקובץ JSON (יחליף נתונים קיימים)</div>
                            </div>
                        </button>

                        {/* Reset */}
                        {!showResetConfirm ? (
                            <button
                                onClick={() => setShowResetConfirm(true)}
                                className="w-full flex items-center gap-4 p-4 rounded-2xl bg-zinc-800/50 border border-red-500/10 hover:bg-red-500/5 hover:border-red-500/30 transition-all group"
                            >
                                <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                                    <RotateCcw className="w-5 h-5 text-red-400" />
                                </div>
                                <div className="text-right">
                                    <div className="font-bold text-red-400 text-sm">איפוס נתונים</div>
                                    <div className="text-xs text-zinc-500">מחק את כל הנתונים ואפס מאפס</div>
                                </div>
                            </button>
                        ) : (
                            <div className="bg-red-500/5 border border-red-500/20 rounded-2xl p-5">
                                <div className="flex items-center gap-3 mb-3">
                                    <AlertTriangle className="w-5 h-5 text-red-400" />
                                    <span className="font-bold text-red-400 text-sm">פעולה בלתי הפיכה!</span>
                                </div>
                                <p className="text-xs text-zinc-400 mb-4">כל הנתונים - מתפללים, תרומות, הוצאות, אזכרות ומושבים - יימחקו לצמיתות.</p>
                                <div className="flex gap-3">
                                    <button
                                        onClick={() => setShowResetConfirm(false)}
                                        className="flex-1 py-2 text-sm font-bold rounded-xl bg-zinc-800 text-zinc-300 hover:bg-zinc-700 transition-colors"
                                    >
                                        ביטול
                                    </button>
                                    <button
                                        onClick={handleReset}
                                        disabled={actionState === 'resetting'}
                                        className="flex-1 py-2 text-sm font-bold rounded-xl bg-red-600 text-white hover:bg-red-700 transition-colors disabled:opacity-50"
                                    >
                                        {actionState === 'resetting' ? 'מאפס...' : 'אפס הכל'}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Status Message */}
                {statusMsg && (
                    <div className={clsx(
                        "mx-6 mb-6 px-4 py-3 rounded-xl text-sm font-medium flex items-center gap-2 border",
                        actionState === 'success' ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" :
                            actionState === 'error' ? "bg-red-500/10 text-red-400 border-red-500/20" :
                                "bg-indigo-500/10 text-indigo-400 border-indigo-500/20"
                    )}>
                        {actionState === 'success' ? <CheckCircle className="w-4 h-4" /> : null}
                        {statusMsg}
                    </div>
                )}

                {/* SoftOr Footer */}
                <div className="flex justify-center py-4 border-t border-white/5 mx-6 mb-4">
                    <SoftOrFooter />
                </div>
            </div>
        </div>
    );
}
