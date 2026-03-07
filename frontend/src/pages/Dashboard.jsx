import { useState, useEffect, useContext, useMemo, useCallback } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { ArrowUpRight, ArrowDownRight, Activity, Wallet, BarChart3, ChevronDown, ChevronUp, Users, TrendingUp, Target, Award, Lightbulb, Calendar, PieChart as PieChartIcon, Layers, Percent, Clock, Zap } from 'lucide-react';
import clsx from 'clsx';
import { ScrollReveal } from '../components/animations/ScrollReveal';
import TextScrollReveal from '../components/animations/TextScrollReveal';
import { useDataRefresh } from '../hooks/useDataRefresh';
import {
    BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, LineChart, Line, CartesianGrid, Legend, Area, AreaChart, RadialBarChart, RadialBar
} from 'recharts';

const CHART_COLORS = ['#818cf8', '#a78bfa', '#c084fc', '#e879f9', '#f472b6', '#fb7185', '#fbbf24', '#34d399', '#22d3ee', '#60a5fa'];
const TIME_RANGES = [
    { id: 'week', label: 'שבוע' },
    { id: 'month', label: 'חודש' },
    { id: 'year', label: 'שנה' },
    { id: '5years', label: '5 שנים' },
];

function getMonthsBefore(count) {
    const months = [];
    const now = new Date();
    for (let i = count - 1; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        const label = d.toLocaleDateString('he-IL', { month: 'short', year: i >= 12 ? '2-digit' : undefined });
        months.push({ key, label, date: d });
    }
    return months;
}

function getMonthCountForRange(range) {
    switch (range) {
        case 'week': return 1;
        case 'month': return 1;
        case 'year': return 12;
        case '5years': return 60;
        default: return 6;
    }
}

export default function Dashboard() {
    const { user } = useContext(AuthContext);
    const [donations, setDonations] = useState([]);
    const [expenses, setExpenses] = useState([]);
    const [members, setMembers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAdvanced, setShowAdvanced] = useState(false);
    const [timeRange, setTimeRange] = useState('year');

    const fetchAll = useCallback(async () => {
        try {
            const [donationsRes, expensesRes, membersRes] = await Promise.all([
                axios.get('/donations'),
                axios.get('/expenses'),
                axios.get('/members')
            ]);
            setDonations(donationsRes.data || []);
            setExpenses(expensesRes.data || []);
            setMembers(membersRes.data || []);
        } catch (error) {
            console.error("Failed to load dashboard data", error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchAll();
    }, [fetchAll]);

    // Listen for data changes from other sections
    useDataRefresh(useMemo(() => ({
        donations: fetchAll,
        expenses: fetchAll,
        members: fetchAll,
        all: fetchAll,
    }), [fetchAll]));

    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    // Core Stats
    const totalDebts = donations.filter(d => d.status === 'PENDING' || d.status === 'PARTIAL').reduce((s, d) => s + d.amount, 0);
    const monthlyIncome = donations.filter(d => {
        const date = new Date(d.createdAt);
        return d.status === 'PAID' && date.getMonth() === currentMonth && date.getFullYear() === currentYear;
    }).reduce((s, d) => s + d.amount, 0);
    const monthlyExpenses = expenses.filter(e => {
        const date = new Date(e.date);
        return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
    }).reduce((s, e) => s + e.amount, 0);

    const totalPaidAll = donations.filter(d => d.status === 'PAID').reduce((s, d) => s + d.amount, 0);
    const totalExpAll = expenses.reduce((s, e) => s + e.amount, 0);
    const netBalance = totalPaidAll - totalExpAll;
    const collectionRate = (totalPaidAll + totalDebts) > 0 ? Math.round((totalPaidAll / (totalPaidAll + totalDebts)) * 100) : 100;

    // Time-range filtered months
    const monthCount = getMonthCountForRange(timeRange);
    const rangeMonths = useMemo(() => getMonthsBefore(monthCount), [monthCount]);

    // Income vs Expenses Trend (by selected range)
    const trendData = useMemo(() => {
        const monthMap = {};
        rangeMonths.forEach(m => { monthMap[m.key] = { name: m.label, income: 0, expenses: 0, net: 0 }; });

        donations.filter(d => d.status === 'PAID').forEach(d => {
            const date = new Date(d.createdAt);
            const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            if (monthMap[key]) monthMap[key].income += d.amount;
        });
        expenses.forEach(e => {
            const date = new Date(e.date);
            const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            if (monthMap[key]) monthMap[key].expenses += e.amount;
        });
        Object.values(monthMap).forEach(m => { m.net = m.income - m.expenses; });

        // For week view, create daily breakdown of last 7 days
        if (timeRange === 'week') {
            const days = [];
            for (let i = 6; i >= 0; i--) {
                const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
                const dateStr = d.toISOString().substring(0, 10);
                const dayLabel = d.toLocaleDateString('he-IL', { weekday: 'short' });
                let dayIncome = 0, dayExpenses = 0;
                donations.filter(don => don.status === 'PAID').forEach(don => {
                    if (new Date(don.createdAt).toISOString().substring(0, 10) === dateStr) dayIncome += don.amount;
                });
                expenses.forEach(exp => {
                    if (new Date(exp.date).toISOString().substring(0, 10) === dateStr) dayExpenses += exp.amount;
                });
                days.push({ name: dayLabel, income: dayIncome, expenses: dayExpenses, net: dayIncome - dayExpenses });
            }
            return days;
        }

        return Object.values(monthMap);
    }, [donations, expenses, rangeMonths, timeRange]);

    // Payment methods pie
    const paymentMethodData = useMemo(() => {
        const methods = {};
        const labels = { CASH: 'מזומן', BIT: 'ביט', TRANSFER: 'העברה', CREDIT: 'אשראי', CHECK: 'צ׳ק', NONE: 'לא נקבע' };
        donations.filter(d => d.status === 'PAID').forEach(d => {
            const m = d.paymentMethod || 'NONE';
            if (!methods[m]) methods[m] = { name: labels[m] || m, value: 0 };
            methods[m].value += d.amount;
        });
        return Object.values(methods).filter(m => m.value > 0);
    }, [donations]);

    // Expense categories pie
    const expenseCategoryData = useMemo(() => {
        const cats = {};
        expenses.forEach(e => {
            if (!cats[e.category]) cats[e.category] = { name: e.category, value: 0 };
            cats[e.category].value += e.amount;
        });
        return Object.values(cats).sort((a, b) => b.value - a.value);
    }, [expenses]);

    // Top donors
    const topDonors = useMemo(() => {
        const donorMap = {};
        donations.filter(d => d.status === 'PAID').forEach(d => {
            const key = d.memberId;
            if (!donorMap[key]) donorMap[key] = { name: `${d.member?.firstName || ''} ${d.member?.lastName || ''}`.trim(), total: 0, count: 0 };
            donorMap[key].total += d.amount;
            donorMap[key].count++;
        });
        return Object.values(donorMap).sort((a, b) => b.total - a.total).slice(0, 5);
    }, [donations]);

    // Member growth
    const memberGrowth = useMemo(() => {
        const monthMap = {};
        rangeMonths.forEach(m => { monthMap[m.key] = { name: m.label, newMembers: 0, cumulative: 0 }; });
        const beforeCount = members.filter(m => {
            const date = new Date(m.createdAt);
            const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            return !monthMap[key];
        }).length;
        let running = beforeCount;
        members.forEach(m => {
            const date = new Date(m.createdAt);
            const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            if (monthMap[key]) monthMap[key].newMembers++;
        });
        Object.keys(monthMap).forEach(key => {
            running += monthMap[key].newMembers;
            monthMap[key].cumulative = running;
        });
        return Object.values(monthMap);
    }, [members, rangeMonths]);

    // Donation frequency by weekday
    const weekdayData = useMemo(() => {
        const days = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
        const counts = Array(7).fill(0);
        donations.forEach(d => {
            const day = new Date(d.createdAt).getDay();
            counts[day]++;
        });
        return days.map((name, i) => ({ name, count: counts[i] }));
    }, [donations]);

    // Average donation amount
    const avgDonation = donations.filter(d => d.status === 'PAID').length > 0
        ? Math.round(totalPaidAll / donations.filter(d => d.status === 'PAID').length)
        : 0;

    // Donor Retention/Engagement stat
    const activeDonors = useMemo(() => {
        const uniqueDonors = new Set();
        donations.filter(d => d.status === 'PAID').forEach(d => {
            const date = new Date(d.createdAt);
            // simple check if it falls in the selected time range months
            const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            if (rangeMonths.some(rm => rm.key === key) || timeRange === 'week') {
                uniqueDonors.add(d.memberId);
            }
        });
        return uniqueDonors.size;
    }, [donations, rangeMonths, timeRange]);

    const retentionRate = members.length > 0 ? Math.round((activeDonors / members.length) * 100) : 0;

    const insights = useMemo(() => {
        const tips = [];
        if (collectionRate < 70) tips.push({ type: 'warning', text: `⚠️ אחוז הגבייה נמוך (${collectionRate}%). שקלו יצירת קשר אישי עם מתפללים שטרם שילמו.` });
        else if (collectionRate < 90) tips.push({ type: 'info', text: `💡 אחוז הגבייה סביר (${collectionRate}%). תזכורת עדינה עשויה לסגור את הפער.` });
        else tips.push({ type: 'success', text: `✅ אחוז גבייה מצוין (${collectionRate}%)! הקהילה מגיבה היטב.` });

        if (netBalance < 0) tips.push({ type: 'warning', text: `⚠️ קופת בית הכנסת בגירעון (₪${Math.abs(netBalance).toLocaleString()}-). שקלו אירוע גיוס או קמפיין תרומות.` });
        else if (netBalance < 1000 && netBalance >= 0) tips.push({ type: 'info', text: '💡 יתרה נמוכה בקופה. מומלץ להגדיל את בסיס התורמים.' });
        else tips.push({ type: 'success', text: `✅ יתרה בריאה בקופה (₪${netBalance.toLocaleString()}). אפשר לתכנן שיפורים!` });

        const inactiveMembers = members.filter(m => !donations.some(d => d.memberId === m.id));
        if (inactiveMembers.length > 3) tips.push({ type: 'info', text: `💡 ${inactiveMembers.length} מתפללים ללא תרומה. הזמנה אישית לסעודות שלישית מחזקת את הקשר.` });

        if (monthlyIncome > monthlyExpenses * 1.5) tips.push({ type: 'success', text: '✅ ההכנסות עולות משמעותית על ההוצאות. זמן מצוין לשדרוג הציוד או הכיבוד!' });
        if (monthlyIncome < monthlyExpenses && monthlyIncome > 0) tips.push({ type: 'warning', text: '⚠️ ההוצאות עולות על ההכנסות החודש. בדקו אם יש הוצאות שניתן לדחות.' });

        if (members.length > 0 && members.length < 20) tips.push({ type: 'info', text: '💡 הקהילה עדיין קטנה. שקלו ערבי הרצאות או שיעורי תורה פתוחים למשיכת מתפללים חדשים.' });
        if (members.length >= 50) tips.push({ type: 'success', text: `✅ ${members.length} מתפללים רשומים – קהילה חזקה! שקלו חלוקת תפקידים ומינוי גבאי עזר.` });

        return tips;
    }, [donations, members, netBalance, totalPaidAll, totalDebts, monthlyIncome, monthlyExpenses, collectionRate]);

    const miniCards = [
        { name: 'סה״כ בהמתנה', value: `₪${totalDebts.toLocaleString()}`, icon: Activity, trendType: totalDebts > 0 ? 'negative' : 'positive', trend: totalDebts > 0 ? 'דורש טיפול' : 'הכל משולם' },
        { name: 'הכנסות החודש', value: `₪${monthlyIncome.toLocaleString()}`, icon: ArrowUpRight, trendType: 'positive', trend: 'תרומות ממומשות' },
        { name: 'הוצאות החודש', value: `₪${monthlyExpenses.toLocaleString()}`, icon: ArrowDownRight, trendType: 'neutral', trend: 'תשלומים שוטפים' },
    ];

    if (loading) return <div className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"><div className="animate-pulse bg-zinc-800 h-8 w-48 rounded mb-6"></div></div>;

    return (
        <div className="py-6 md:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-screen">
            <ScrollReveal>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-12 pb-6 border-b border-zinc-800">
                    <div>
                        <TextScrollReveal textClassName="text-3xl sm:text-5xl md:text-7xl font-black bg-gradient-to-l from-indigo-400 to-purple-400 bg-clip-text text-transparent tracking-tighter" blurStrength={2}>
                            {`שלום, ${user?.name}`}
                        </TextScrollReveal>
                        <p className="mt-2 sm:mt-4 text-base sm:text-xl text-zinc-400">סקירה כללית של נתוני {user?.synagogueName}</p>
                    </div>
                </div>
            </ScrollReveal>

            {/* NET BALANCE - Wide card on top */}
            <ScrollReveal>
                <div className={clsx(
                    "relative overflow-hidden rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-2xl border mb-6 sm:mb-8 group transition-all duration-300",
                    netBalance >= 0
                        ? "bg-gradient-to-l from-emerald-900/30 to-zinc-900/60 border-emerald-500/20 hover:border-emerald-500/40"
                        : "bg-gradient-to-l from-rose-900/30 to-zinc-900/60 border-rose-500/20 hover:border-rose-500/40"
                )}>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-5">
                            <div className={clsx("rounded-2xl p-4 ring-1", netBalance >= 0 ? "bg-emerald-500/10 ring-emerald-500/20" : "bg-rose-500/10 ring-rose-500/20")}>
                                <Wallet className={clsx("h-8 w-8", netBalance >= 0 ? "text-emerald-400" : "text-rose-400")} />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-zinc-400">יתרה בקופה</p>
                                <p className={clsx("text-2xl sm:text-4xl md:text-5xl font-black tracking-tight mt-1", netBalance >= 0 ? "text-emerald-400" : "text-rose-400")}>
                                    ₪{Math.abs(netBalance).toLocaleString()}{netBalance < 0 ? '-' : ''}
                                </p>
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-2 sm:gap-4 items-center">
                            <div className="bg-black/20 rounded-xl px-4 py-2 border border-white/5">
                                <div className="text-[10px] text-zinc-500 font-bold">אחוז גבייה</div>
                                <div className="text-lg font-black text-white">{collectionRate}%</div>
                            </div>
                            <div className="bg-black/20 rounded-xl px-4 py-2 border border-white/5">
                                <div className="text-[10px] text-zinc-500 font-bold">מתפללים</div>
                                <div className="text-lg font-black text-white">{members.length}</div>
                            </div>
                            <div className="bg-black/20 rounded-xl px-4 py-2 border border-white/5">
                                <div className="text-[10px] text-zinc-500 font-bold">ממוצע תרומה</div>
                                <div className="text-lg font-black text-white">₪{avgDonation.toLocaleString()}</div>
                            </div>
                            <span className={clsx("rounded-full px-4 py-1.5 text-xs font-bold ring-1 ring-inset",
                                netBalance >= 0 ? "text-emerald-400 bg-emerald-400/10 ring-emerald-400/20" : "text-rose-400 bg-rose-400/10 ring-rose-400/20"
                            )}>{netBalance >= 0 ? 'יתרה חיובית' : 'גירעון'}</span>
                        </div>
                    </div>
                </div>
            </ScrollReveal>

            {/* Mini Stat Cards */}
            <div className="grid grid-cols-1 gap-4 sm:gap-6 sm:grid-cols-3 mb-8 sm:mb-12">
                {miniCards.map((item, index) => (
                    <ScrollReveal key={item.name} options={{ threshold: 0.1, transitionDelay: `${index * 100}ms` }} className="h-full">
                        <div className="relative overflow-hidden rounded-3xl bg-zinc-900/50 backdrop-blur-sm p-6 shadow-2xl border border-white/5 hover:border-indigo-500/30 transition-all duration-300 h-full group">
                            <dt>
                                <div className="absolute rounded-2xl bg-indigo-500/10 p-3 ring-1 ring-indigo-500/20 group-hover:scale-110 transition-transform duration-300">
                                    <item.icon className="h-6 w-6 text-indigo-400" />
                                </div>
                                <p className="mr-16 truncate text-sm font-medium text-zinc-400">{item.name}</p>
                            </dt>
                            <dd className="mr-16 flex items-baseline mt-2">
                                <p className="text-2xl font-black text-white">{item.value}</p>
                            </dd>
                            <div className="mt-4 border-t border-white/5 pt-4">
                                <span className={clsx(
                                    item.trendType === 'positive' ? 'text-emerald-400 bg-emerald-400/10 ring-1 ring-emerald-400/20' :
                                        item.trendType === 'negative' ? 'text-rose-400 bg-rose-400/10 ring-1 ring-rose-400/20' :
                                            'text-zinc-400 bg-zinc-800 ring-1 ring-white/10',
                                    "inline-flex rounded-full px-3 py-1 text-xs font-bold"
                                )}>{item.trend}</span>
                            </div>
                        </div>
                    </ScrollReveal>
                ))}
            </div>

            {/* Advanced Dashboard Toggle */}
            <ScrollReveal>
                <button onClick={() => setShowAdvanced(!showAdvanced)}
                    className="flex items-center gap-3 mb-8 text-sm font-bold text-indigo-400 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 px-6 py-3 rounded-xl transition-all">
                    <BarChart3 className="w-5 h-5" />
                    {showAdvanced ? 'הסתר דשבורד מתקדם' : 'הצג דשבורד מתקדם'}
                    {showAdvanced ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
            </ScrollReveal>

            {showAdvanced && (
                <div className="space-y-6">
                    {/* Header Toolbar */}
                    <div className="flex flex-col gap-4 bg-zinc-900/40 border border-white/5 rounded-2xl p-3 sm:p-4 backdrop-blur-xl">
                        <div className="flex items-center gap-1 sm:gap-2 bg-black/40 rounded-xl p-1 w-full sm:w-fit overflow-x-auto no-scrollbar">
                            <Clock className="w-4 h-4 text-zinc-500 mr-2" />
                            {TIME_RANGES.map(r => (
                                <button key={r.id} onClick={() => setTimeRange(r.id)}
                                    className={clsx("px-4 py-1.5 rounded-lg text-xs font-bold transition-all",
                                        timeRange === r.id ? 'bg-indigo-600/80 text-white shadow-lg shadow-indigo-500/20' : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
                                    )}>{r.label}</button>
                            ))}
                        </div>
                        <div className="flex items-center gap-4 sm:gap-6 px-2 sm:px-4 overflow-x-auto no-scrollbar">
                            <div className="text-right">
                                <div className="text-[10px] uppercase tracking-wider text-zinc-500 font-bold">תורמים פעילים בטווח הנתון</div>
                                <div className="text-lg font-black text-white">{activeDonors} <span className="text-xs text-zinc-500">מתוך {members.length}</span></div>
                            </div>
                            <div className="w-px h-8 bg-white/10"></div>
                            <div className="text-right">
                                <div className="text-[10px] uppercase tracking-wider text-zinc-500 font-bold">מעורבות קהילה</div>
                                <div className="flex items-center gap-2">
                                    <div className="w-16 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                                        <div className="h-full bg-indigo-500" style={{ width: `${retentionRate}%` }}></div>
                                    </div>
                                    <div className="text-sm font-black text-indigo-400">{retentionRate}%</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Bento Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">

                        {/* Span 2: Trend Chart */}
                        <ScrollReveal className="xl:col-span-2 group">
                            <div className="bg-zinc-900/40 backdrop-blur-2xl border border-white/5 rounded-3xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:border-indigo-500/20 transition-all duration-500 h-full relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl group-hover:bg-indigo-500/10 transition-colors"></div>
                                <h3 className="text-lg font-black text-white mb-6 flex items-center gap-2 relative z-10">
                                    <div className="p-2 bg-indigo-500/10 rounded-lg"><TrendingUp className="w-4 h-4 text-indigo-400" /></div>
                                    הכנסות מול הוצאות
                                </h3>
                                <div className="h-52 sm:h-72 w-full relative z-10" dir="ltr">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                            <defs>
                                                <linearGradient id="incGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#818cf8" stopOpacity={0.4} /><stop offset="95%" stopColor="#818cf8" stopOpacity={0} /></linearGradient>
                                                <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#fb7185" stopOpacity={0.4} /><stop offset="95%" stopColor="#fb7185" stopOpacity={0} /></linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                                            <XAxis dataKey="name" stroke="#666" fontSize={10} tickLine={false} axisLine={false} interval={timeRange === '5years' ? 5 : 0} />
                                            <YAxis stroke="#666" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(v) => `₪${v > 1000 ? (v / 1000).toFixed(0) + 'k' : v}`} />
                                            <Tooltip contentStyle={{ backgroundColor: 'rgba(24,24,27,0.8)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', fontSize: '13px', boxShadow: '0 10px 40px -10px rgba(0,0,0,0.5)' }} formatter={(v) => [`₪${v.toLocaleString()}`]} itemStyle={{ fontWeight: 'bold' }} />
                                            <Legend iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
                                            <Area type="monotone" dataKey="income" name="הכנסות" stroke="#818cf8" fill="url(#incGrad)" strokeWidth={3} activeDot={{ r: 6, fill: '#818cf8', stroke: '#fff', strokeWidth: 2 }} />
                                            <Area type="monotone" dataKey="expenses" name="הוצאות" stroke="#fb7185" fill="url(#expGrad)" strokeWidth={3} activeDot={{ r: 6, fill: '#fb7185', stroke: '#fff', strokeWidth: 2 }} />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        </ScrollReveal>

                        {/* Span 1: Top Donors */}
                        <ScrollReveal className="xl:col-span-1 group">
                            <div className="bg-zinc-900/40 backdrop-blur-2xl border border-white/5 rounded-3xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:border-amber-500/20 transition-all duration-500 h-full relative overflow-hidden flex flex-col">
                                <div className="absolute top-0 left-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl group-hover:bg-amber-500/10 transition-colors"></div>
                                <h3 className="text-lg font-black text-white mb-6 flex items-center gap-2 relative z-10">
                                    <div className="p-2 bg-amber-500/10 rounded-lg"><Award className="w-4 h-4 text-amber-400" /></div>
                                    תורמים מובילים
                                </h3>

                                {topDonors.length > 0 ? (
                                    <div className="space-y-4 flex-1 relative z-10">
                                        {topDonors.map((donor, i) => {
                                            const maxAmount = topDonors[0].total;
                                            const percent = Math.max(5, Math.round((donor.total / maxAmount) * 100));
                                            return (
                                                <div key={i} className="relative p-3 rounded-2xl border border-white/5 bg-black/20 overflow-hidden group/item hover:bg-black/40 transition-colors">
                                                    <div className="absolute top-0 right-0 h-full bg-gradient-to-l from-indigo-500/10 to-transparent transition-all duration-1000" style={{ width: `${percent}%` }}></div>
                                                    <div className="relative z-10 flex items-center justify-between">
                                                        <div className="flex items-center gap-3">
                                                            <div className={clsx("w-8 h-8 rounded-full flex items-center justify-center font-black text-xs shadow-inner",
                                                                i === 0 ? "bg-amber-500/20 text-amber-400 ring-1 ring-amber-500/30" : i === 1 ? "bg-zinc-300/20 text-zinc-300 ring-1 ring-zinc-400/30" : i === 2 ? "bg-orange-500/20 text-orange-400 ring-1 ring-orange-500/30" : "bg-zinc-800 text-zinc-400"
                                                            )}>{i + 1}</div>
                                                            <div>
                                                                <div className="font-bold text-white text-sm">{donor.name}</div>
                                                                <div className="text-[10px] text-zinc-500">{donor.count} תרומות</div>
                                                            </div>
                                                        </div>
                                                        <div className="text-base font-black text-indigo-300">₪{donor.total.toLocaleString()}</div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <div className="flex-1 flex items-center justify-center text-zinc-500 text-sm">אין נתונים מספיקים</div>
                                )}
                            </div>
                        </ScrollReveal>

                        {/* Net line + Payments pie */}
                        <ScrollReveal className="xl:col-span-1 group">
                            <div className="bg-zinc-900/40 backdrop-blur-2xl border border-white/5 rounded-3xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:border-emerald-500/20 transition-all duration-500 h-full relative overflow-hidden">
                                <div className="absolute -bottom-10 -right-10 w-48 h-48 bg-emerald-500/5 rounded-full blur-3xl group-hover:bg-emerald-500/10"></div>
                                <h3 className="text-lg font-black text-white mb-6 flex items-center gap-2 relative z-10">
                                    <div className="p-2 bg-emerald-500/10 rounded-lg"><Layers className="w-4 h-4 text-emerald-400" /></div>
                                    רווח חודשי (נטו)
                                </h3>
                                <div className="h-48 w-full relative z-10" dir="ltr">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <LineChart data={trendData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                                            <XAxis dataKey="name" stroke="#666" fontSize={10} tickLine={false} axisLine={false} interval={timeRange === '5years' ? 5 : 0} />
                                            <YAxis stroke="#666" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(v) => `₪${v > 1000 ? (v / 1000).toFixed(0) + 'k' : v}`} />
                                            <Tooltip contentStyle={{ backgroundColor: 'rgba(24,24,27,0.8)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', fontSize: '13px' }} formatter={(v) => [`₪${v.toLocaleString()}`]} itemStyle={{ fontWeight: 'bold' }} />
                                            <Line type="monotone" dataKey="net" name="נטו" stroke="#34d399" strokeWidth={3} dot={{ fill: '#34d399', r: 4, strokeWidth: 0 }} activeDot={{ r: 6, stroke: '#fff', strokeWidth: 2 }} />
                                        </LineChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        </ScrollReveal>

                        <ScrollReveal className="xl:col-span-1 group">
                            <div className="bg-zinc-900/40 backdrop-blur-2xl border border-white/5 rounded-3xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:border-purple-500/20 transition-all duration-500 h-full relative overflow-hidden">
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-purple-500/5 rounded-full blur-2xl group-hover:bg-purple-500/10"></div>
                                <h3 className="text-lg font-black text-white mb-2 flex items-center gap-2 relative z-10">
                                    <div className="p-2 bg-purple-500/10 rounded-lg"><Target className="w-4 h-4 text-purple-400" /></div>
                                    אמצעי תשלום
                                </h3>
                                {paymentMethodData.length > 0 ? (
                                    <div className="h-56 w-full relative z-10" dir="ltr">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie data={paymentMethodData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={6} dataKey="value" cornerRadius={6}>
                                                    {paymentMethodData.map((_, idx) => (<Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} style={{ filter: 'drop-shadow(0px 4px 6px rgba(0,0,0,0.3))' }} />))}
                                                </Pie>
                                                <Tooltip contentStyle={{ backgroundColor: 'rgba(24,24,27,0.8)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', fontSize: '13px' }} formatter={(v) => [`₪${v.toLocaleString()}`]} />
                                                <Legend iconType="circle" wrapperStyle={{ fontSize: '11px' }} />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    </div>
                                ) : (<div className="h-56 flex justify-center items-center text-zinc-500 text-sm z-10 relative">אין נתוני תשלום</div>)}
                            </div>
                        </ScrollReveal>

                        <ScrollReveal className="xl:col-span-1 group">
                            <div className="bg-zinc-900/40 backdrop-blur-2xl border border-white/5 rounded-3xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:border-rose-500/20 transition-all duration-500 h-full relative overflow-hidden flex flex-col">
                                <h3 className="text-lg font-black text-white mb-2 flex items-center gap-2 relative z-10">
                                    <div className="p-2 bg-rose-500/10 rounded-lg"><PieChartIcon className="w-4 h-4 text-rose-400" /></div>
                                    חלוקת הוצאות
                                </h3>
                                {expenseCategoryData.length > 0 ? (
                                    <div className="h-56 w-full relative z-10" dir="ltr">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie data={expenseCategoryData} cx="50%" cy="50%" innerRadius={40} outerRadius={80} paddingAngle={4} dataKey="value" cornerRadius={4}>
                                                    {expenseCategoryData.map((_, idx) => (<Cell key={idx} fill={CHART_COLORS[(idx + 3) % CHART_COLORS.length]} />))}
                                                </Pie>
                                                <Tooltip contentStyle={{ backgroundColor: 'rgba(24,24,27,0.8)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', fontSize: '13px' }} formatter={(v) => [`₪${v.toLocaleString()}`]} />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    </div>
                                ) : (<div className="h-56 flex justify-center items-center text-zinc-500 text-sm z-10 relative">אין נתוני הוצאות</div>)}
                            </div>
                        </ScrollReveal>

                        {/* Insights & Growth (Span 3 horizontally on large) */}
                        <ScrollReveal className="xl:col-span-2 group">
                            <div className="bg-zinc-900/40 backdrop-blur-2xl border border-white/5 rounded-3xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:border-cyan-500/20 transition-all duration-500 h-full relative overflow-hidden flex flex-col">
                                <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl group-hover:bg-cyan-500/10"></div>
                                <h3 className="text-lg font-black text-white mb-6 flex items-center gap-2 relative z-10">
                                    <div className="p-2 bg-cyan-500/10 rounded-lg"><Users className="w-4 h-4 text-cyan-400" /></div>
                                    הצטרפות מתפללים
                                </h3>
                                <div className="h-56 w-full relative z-10" dir="ltr">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={memberGrowth} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                            <defs>
                                                <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#22d3ee" /><stop offset="100%" stopColor="#0ea5e9" /></linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                                            <XAxis dataKey="name" stroke="#666" fontSize={10} tickLine={false} axisLine={false} interval={timeRange === '5years' ? 5 : 0} />
                                            <YAxis stroke="#666" fontSize={10} tickLine={false} axisLine={false} allowDecimals={false} />
                                            <Tooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} contentStyle={{ backgroundColor: 'rgba(24,24,27,0.8)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', fontSize: '13px' }} />
                                            <Bar dataKey="newMembers" name="מצטרפים חדשים" fill="url(#barGrad)" radius={[8, 8, 8, 8]} barSize={timeRange === 'week' ? 40 : 20} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        </ScrollReveal>

                        <ScrollReveal className="xl:col-span-1 group">
                            <div className="bg-zinc-900/40 backdrop-blur-2xl border border-white/5 rounded-3xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:border-yellow-500/20 transition-all duration-500 h-full overflow-hidden flex flex-col">
                                <h3 className="text-lg font-black text-white mb-4 flex items-center gap-2 relative z-10">
                                    <div className="p-2 bg-amber-500/10 rounded-lg"><Lightbulb className="w-4 h-4 text-amber-400" /></div>
                                    תובנות והמלצות
                                </h3>
                                <div className="flex-1 overflow-y-auto space-y-3 pr-2" style={{ scrollbarWidth: 'thin', scrollbarColor: '#333 transparent' }}>
                                    {insights.map((tip, i) => (
                                        <div key={i} className={clsx("px-4 py-3.5 rounded-2xl text-sm font-medium border relative overflow-hidden group/tip",
                                            tip.type === 'warning' && "bg-rose-500/5 border-rose-500/20 text-rose-200",
                                            tip.type === 'info' && "bg-indigo-500/5 border-indigo-500/20 text-indigo-200",
                                            tip.type === 'success' && "bg-emerald-500/5 border-emerald-500/20 text-emerald-200",
                                        )}>
                                            <div className="relative z-10 flex gap-3">
                                                <div className="shrink-0 mt-0.5">
                                                    {tip.type === 'warning' && <Zap className="w-4 h-4 text-rose-400" />}
                                                    {tip.type === 'info' && <Lightbulb className="w-4 h-4 text-indigo-400" />}
                                                    {tip.type === 'success' && <Award className="w-4 h-4 text-emerald-400" />}
                                                </div>
                                                <span className="leading-relaxed">{tip.text.replace(/^[⚠️💡✅]\s*/, '')}</span>
                                            </div>
                                            <div className={clsx("absolute top-0 right-0 w-1 h-full",
                                                tip.type === 'warning' && "bg-rose-500",
                                                tip.type === 'info' && "bg-indigo-500",
                                                tip.type === 'success' && "bg-emerald-500",
                                            )}></div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </ScrollReveal>
                    </div>
                </div>
            )}
        </div>
    );
}
