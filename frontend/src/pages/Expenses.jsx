import { useState, useEffect, useMemo, useCallback } from 'react';
import axios from 'axios';
import { format } from 'date-fns';
import { ReceiptText, PlusCircle, Building2, Droplet, Zap, FileText, Trash2, TrendingDown, Calendar, BarChart3, Wifi, ShieldCheck, Heart, Wrench, ChevronDown, ChevronUp } from 'lucide-react';
import clsx from 'clsx';
import { ScrollReveal } from '../components/animations/ScrollReveal';
import TextScrollReveal from '../components/animations/TextScrollReveal';
import { useDataRefresh, triggerDataRefresh } from '../hooks/useDataRefresh';

const CATEGORIES = [
    { id: 'חשמל', icon: Zap, color: 'text-yellow-400', bg: 'bg-yellow-500/10', ring: 'ring-yellow-500/20' },
    { id: 'מים', icon: Droplet, color: 'text-blue-400', bg: 'bg-blue-500/10', ring: 'ring-blue-500/20' },
    { id: 'ארנונה ומיסים', icon: Building2, color: 'text-purple-400', bg: 'bg-purple-500/10', ring: 'ring-purple-500/20' },
    { id: 'אינטרנט ותקשורת', icon: Wifi, color: 'text-cyan-400', bg: 'bg-cyan-500/10', ring: 'ring-cyan-500/20' },
    { id: 'כיבוד וסעודות מצווה', icon: Heart, color: 'text-pink-400', bg: 'bg-pink-500/10', ring: 'ring-pink-500/20' },
    { id: 'תחזוקה ונקיון', icon: Wrench, color: 'text-orange-400', bg: 'bg-orange-500/10', ring: 'ring-orange-500/20' },
    { id: 'ביטוח', icon: ShieldCheck, color: 'text-emerald-400', bg: 'bg-emerald-500/10', ring: 'ring-emerald-500/20' },
    { id: 'ספרי קודש וציוד', icon: FileText, color: 'text-indigo-400', bg: 'bg-indigo-500/10', ring: 'ring-indigo-500/20' },
    { id: 'אחר', icon: ReceiptText, color: 'text-zinc-400', bg: 'bg-zinc-500/10', ring: 'ring-zinc-500/20' },
];

const getCategoryMeta = (catId) => CATEGORIES.find(c => c.id === catId) || CATEGORIES[CATEGORIES.length - 1];

export default function Expenses() {
    const [expenses, setExpenses] = useState([]);
    const [loading, setLoading] = useState(true);

    // Add Expense State
    const [isAdding, setIsAdding] = useState(false);
    const [newExpense, setNewExpense] = useState({
        amount: '',
        category: CATEGORIES[0].id,
        description: '',
        date: format(new Date(), 'yyyy-MM-dd')
    });

    // Toggle details
    const [showBreakdown, setShowBreakdown] = useState(true);

    // Delete confirmation
    const [deletingId, setDeletingId] = useState(null);

    const fetchExpenses = useCallback(async () => {
        try {
            const res = await axios.get('/expenses');
            setExpenses(res.data || []);
        } catch (error) {
            console.error('Error fetching expenses', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchExpenses();
    }, [fetchExpenses]);

    useDataRefresh(useMemo(() => ({ expenses: fetchExpenses }), [fetchExpenses]));

    const handleAddExpense = async (e) => {
        e.preventDefault();
        try {
            await axios.post('/expenses', newExpense);
            setIsAdding(false);
            setNewExpense({
                amount: '',
                category: CATEGORIES[0].id,
                description: '',
                date: format(new Date(), 'yyyy-MM-dd')
            });
            fetchExpenses();
            triggerDataRefresh('expenses');
        } catch (error) {
            console.error("Error adding expense", error);
        }
    };

    const handleDeleteExpense = async (id) => {
        try {
            await axios.delete(`/expenses/${id}`);
            setDeletingId(null);
            fetchExpenses();
            triggerDataRefresh('expenses');
        } catch (error) {
            console.error("Error deleting expense", error);
        }
    };

    // --- Stats ---
    const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);

    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const thisMonthExpenses = expenses.filter(e => {
        const d = new Date(e.date);
        return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    });
    const thisMonthTotal = thisMonthExpenses.reduce((s, e) => s + e.amount, 0);

    // Category breakdown for this month
    const categoryBreakdown = CATEGORIES.map(cat => {
        const catExpenses = thisMonthExpenses.filter(e => e.category === cat.id);
        const total = catExpenses.reduce((s, e) => s + e.amount, 0);
        return { ...cat, total, count: catExpenses.length };
    }).filter(c => c.total > 0).sort((a, b) => b.total - a.total);

    if (loading) return <div className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-zinc-500">טוען נתונים...</div>;

    return (
        <div className="py-6 md:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-screen">
            {/* Header */}
            <ScrollReveal>
                <div className="sm:flex sm:items-center mb-8">
                    <div className="sm:flex-auto">
                        <div className="flex items-center gap-4 mb-2">
                            <div className="p-3 bg-rose-500/10 rounded-xl ring-1 ring-rose-500/20">
                                <ReceiptText className="w-8 h-8 text-rose-400" />
                            </div>
                            <TextScrollReveal textClassName="text-4xl font-black text-zinc-100 tracking-tight" blurStrength={2}>
                                ניהול הוצאות בית הכנסת
                            </TextScrollReveal>
                        </div>
                        <p className="mt-2 text-lg text-zinc-400">
                            מעקב אחר תשלומים לספקים, חשבונות שוטפים, תחזוקה, כיבוד, ביטוח ועוד.
                        </p>
                    </div>
                    <div className="mt-6 sm:ml-16 sm:mt-0 sm:flex-none">
                        <button
                            onClick={() => setIsAdding(!isAdding)}
                            className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-6 py-3 text-center text-sm font-bold text-white shadow-lg hover:bg-rose-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 transition-all active:scale-95 border border-rose-500/50"
                        >
                            {isAdding ? 'ביטול' : (
                                <>
                                    <PlusCircle className="h-5 w-5" /> רישום הוצאה חדשה
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </ScrollReveal>

            {/* Stats Bar */}
            <ScrollReveal>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
                    <div className="bg-zinc-900/60 border border-white/5 rounded-2xl p-5">
                        <div className="flex items-center gap-2 text-xs font-bold text-zinc-500 mb-2">
                            <TrendingDown className="w-4 h-4 text-rose-400" /> סה״כ הוצאות
                        </div>
                        <div className="text-2xl font-black text-rose-400">₪{totalExpenses.toLocaleString()}</div>
                        <div className="text-xs text-zinc-500 mt-1">{expenses.length} רשומות</div>
                    </div>
                    <div className="bg-zinc-900/60 border border-white/5 rounded-2xl p-5">
                        <div className="flex items-center gap-2 text-xs font-bold text-zinc-500 mb-2">
                            <Calendar className="w-4 h-4 text-amber-400" /> הוצאות החודש
                        </div>
                        <div className="text-2xl font-black text-amber-400">₪{thisMonthTotal.toLocaleString()}</div>
                        <div className="text-xs text-zinc-500 mt-1">{thisMonthExpenses.length} רשומות</div>
                    </div>
                    <div className="bg-zinc-900/60 border border-white/5 rounded-2xl p-5 col-span-2 sm:col-span-1">
                        <div className="flex items-center gap-2 text-xs font-bold text-zinc-500 mb-2">
                            <BarChart3 className="w-4 h-4 text-indigo-400" /> ממוצע לרשומה
                        </div>
                        <div className="text-2xl font-black text-white">
                            ₪{expenses.length > 0 ? Math.round(totalExpenses / expenses.length).toLocaleString() : 0}
                        </div>
                    </div>
                </div>
            </ScrollReveal>

            {/* Category Breakdown (this month) */}
            {categoryBreakdown.length > 0 && (
                <ScrollReveal>
                    <div className="mb-8">
                        <button
                            onClick={() => setShowBreakdown(!showBreakdown)}
                            className="flex items-center gap-2 text-sm font-bold text-zinc-400 hover:text-white transition-colors mb-4"
                        >
                            {showBreakdown ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                            פירוט לפי קטגוריה (החודש)
                        </button>
                        {showBreakdown && (
                            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                                {categoryBreakdown.map(cat => {
                                    const CatIcon = cat.icon;
                                    const pct = thisMonthTotal > 0 ? Math.round((cat.total / thisMonthTotal) * 100) : 0;
                                    return (
                                        <div key={cat.id} className={clsx("rounded-2xl border border-white/5 p-4 flex flex-col gap-2", cat.bg)}>
                                            <div className="flex items-center gap-2">
                                                <CatIcon className={clsx("w-4 h-4", cat.color)} />
                                                <span className="text-xs font-bold text-white">{cat.id}</span>
                                            </div>
                                            <div className={clsx("text-lg font-black", cat.color)}>₪{cat.total.toLocaleString()}</div>
                                            <div className="w-full bg-black/20 rounded-full h-1.5 overflow-hidden">
                                                <div className={clsx("h-full rounded-full transition-all duration-700", cat.color.replace('text-', 'bg-'))} style={{ width: `${pct}%` }}></div>
                                            </div>
                                            <div className="text-xs text-zinc-500">{pct}% מהחודש • {cat.count} רשומות</div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </ScrollReveal>
            )}

            {/* Add Expense Form */}
            {isAdding && (
                <div className="mt-2 bg-zinc-900/50 backdrop-blur-sm shadow-2xl ring-1 ring-white/10 rounded-3xl p-8 mb-8 border-t-4 border-rose-500">
                    <form onSubmit={handleAddExpense} className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-6 items-end">
                        <div className="sm:col-span-1">
                            <label className="block text-sm font-bold leading-6 text-zinc-300">סכום (₪)</label>
                            <div className="mt-2 text-right">
                                <input
                                    type="number"
                                    required
                                    min="0"
                                    step="0.01"
                                    value={newExpense.amount}
                                    onChange={e => setNewExpense({ ...newExpense, amount: e.target.value })}
                                    className="block w-full rounded-xl border-0 py-2.5 px-4 text-rose-400 ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-inset focus:ring-rose-500 bg-zinc-950 sm:text-lg font-black transition-shadow hover:ring-white/20"
                                />
                            </div>
                        </div>

                        <div className="sm:col-span-2">
                            <label className="block text-sm font-bold leading-6 text-zinc-300">קטגוריה</label>
                            <div className="mt-2 text-right">
                                <select
                                    value={newExpense.category}
                                    onChange={e => setNewExpense({ ...newExpense, category: e.target.value })}
                                    className="block w-full rounded-xl border-0 py-3 px-4 text-white ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-inset focus:ring-rose-500 bg-zinc-950 sm:text-base font-medium transition-shadow hover:ring-white/20"
                                >
                                    {CATEGORIES.map(cat => (
                                        <option key={cat.id} value={cat.id}>{cat.id}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="sm:col-span-1">
                            <label className="block text-sm font-bold leading-6 text-zinc-300">תאריך</label>
                            <div className="mt-2 text-right">
                                <input
                                    type="date"
                                    value={newExpense.date}
                                    onChange={e => setNewExpense({ ...newExpense, date: e.target.value })}
                                    className="block w-full rounded-xl border-0 py-2.5 px-4 text-white ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-inset focus:ring-rose-500 bg-zinc-950 sm:text-base transition-shadow hover:ring-white/20"
                                    dir="ltr"
                                />
                            </div>
                        </div>

                        <div className="sm:col-span-1">
                            <label className="block text-sm font-bold leading-6 text-zinc-300">תיאור</label>
                            <div className="mt-2 text-right">
                                <input
                                    type="text"
                                    placeholder="למשל חשבון חשמל"
                                    value={newExpense.description}
                                    onChange={e => setNewExpense({ ...newExpense, description: e.target.value })}
                                    className="block w-full rounded-xl border-0 py-2.5 px-4 text-white ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-inset focus:ring-rose-500 bg-zinc-950 sm:text-base transition-shadow hover:ring-white/20 placeholder:text-zinc-600"
                                />
                            </div>
                        </div>

                        <div className="sm:col-span-1 flex items-end">
                            <button
                                type="submit"
                                className="w-full rounded-xl bg-rose-600 px-4 py-3 text-base font-bold text-white shadow-lg hover:bg-rose-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500 transition-all active:scale-95 border border-rose-500/50"
                            >
                                שמור
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Expenses Table */}
            <div className="mt-4 flow-root">
                <div className="overflow-x-auto shadow-2xl ring-1 ring-white/10 rounded-2xl sm:rounded-3xl bg-zinc-900/40 backdrop-blur-xl">
                    <table className="min-w-full divide-y divide-white/5 mobile-cards">
                        <thead className="bg-zinc-950/50 border-b border-white/10">
                            <tr>
                                <th scope="col" className="py-5 pl-4 pr-6 text-right text-sm font-bold text-zinc-300 sm:pl-6">קטגוריה</th>
                                <th scope="col" className="px-3 py-5 text-right text-sm font-bold text-zinc-300">תיאור</th>
                                <th scope="col" className="px-3 py-5 text-right text-sm font-bold text-zinc-300">תאריך</th>
                                <th scope="col" className="px-3 py-5 text-right text-base font-black text-white">סכום</th>
                                <th scope="col" className="py-5 pr-4 text-left w-16"><span className="sr-only">פעולות</span></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5 bg-transparent">
                            {!expenses || expenses.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="text-center py-16 text-zinc-500 font-medium">
                                        לא תועדו הוצאות במערכת. לחץ "רישום הוצאה חדשה" כדי להתחיל.
                                    </td>
                                </tr>
                            ) : (
                                expenses.map((expense) => {
                                    const catMeta = getCategoryMeta(expense.category);
                                    const CatIcon = catMeta.icon;
                                    return (
                                        <tr key={expense.id} className="hover:bg-zinc-800/50 transition-colors group">
                                            <td className="whitespace-nowrap py-5 pl-4 pr-6 text-sm font-bold text-white sm:pl-6">
                                                <div className="flex items-center gap-3">
                                                    <span className={clsx(catMeta.bg, "p-2.5 rounded-xl ring-1", catMeta.ring)}>
                                                        <CatIcon className={clsx("h-5 w-5", catMeta.color)} />
                                                    </span>
                                                    {expense.category}
                                                </div>
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-5 text-sm font-medium text-zinc-400">{expense.description || '-'}</td>
                                            <td className="whitespace-nowrap px-3 py-5 text-sm font-mono text-zinc-500">
                                                {format(new Date(expense.date), 'dd/MM/yyyy')}
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-5 text-lg font-black text-white tracking-tight">
                                                ₪{expense.amount.toLocaleString()}
                                            </td>
                                            <td className="whitespace-nowrap py-5 pr-4">
                                                {deletingId === expense.id ? (
                                                    <div className="flex items-center gap-2">
                                                        <button
                                                            onClick={() => handleDeleteExpense(expense.id)}
                                                            className="text-xs font-bold text-red-400 bg-red-500/10 hover:bg-red-500/20 px-3 py-1.5 rounded-lg transition-colors"
                                                        >
                                                            אישור
                                                        </button>
                                                        <button
                                                            onClick={() => setDeletingId(null)}
                                                            className="text-xs font-bold text-zinc-400 bg-zinc-800 hover:bg-zinc-700 px-3 py-1.5 rounded-lg transition-colors"
                                                        >
                                                            ביטול
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <button
                                                        onClick={() => setDeletingId(expense.id)}
                                                        className="p-2 text-zinc-600 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors sm:opacity-0 sm:group-hover:opacity-100"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>

                    {/* Table Footer - Total */}
                    {expenses.length > 0 && (
                        <div className="bg-zinc-950/50 border-t border-white/10 px-6 py-4 flex items-center justify-between">
                            <span className="text-sm font-bold text-zinc-400">סה״כ {expenses.length} הוצאות</span>
                            <span className="text-xl font-black text-rose-400">₪{totalExpenses.toLocaleString()}</span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
