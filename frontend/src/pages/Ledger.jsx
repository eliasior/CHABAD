import { useState, useEffect, useMemo, useCallback } from 'react';
import axios from 'axios';
import { format } from 'date-fns';
import { CheckCircle2, CircleDollarSign, Wallet, ChevronDown, ChevronUp, Filter, Download } from 'lucide-react';
import clsx from 'clsx';
import TextScrollReveal from '../components/animations/TextScrollReveal';
import ScrollStack, { ScrollStackItem } from '../components/animations/ScrollStack';
import { useDataRefresh, triggerDataRefresh } from '../hooks/useDataRefresh';
import { ScrollReveal } from '../components/animations/ScrollReveal';

const STATUS_BADGES = {
    PENDING: { label: 'ממתין לתשלום', class: 'bg-rose-500/10 text-rose-400 ring-rose-500/20' },
    PARTIAL: { label: 'שולם חלקית', class: 'bg-yellow-500/10 text-yellow-400 ring-yellow-500/20' },
    PAID: { label: 'שולם', class: 'bg-emerald-500/10 text-emerald-400 ring-emerald-500/20' },
    CANCELLED: { label: 'בוטל', class: 'bg-zinc-500/10 text-zinc-400 ring-zinc-500/20' },
};

const PAYMENT_METHODS = {
    NONE: 'טרם נקבע',
    CASH: 'מזומן',
    BIT: 'ביט/פייבוקס',
    TRANSFER: 'העברה בנקאית',
    CREDIT: 'אשראי',
    CHECK: 'צ\'ק'
};

const FILTER_OPTIONS = [
    { id: 'ALL', label: 'הכל' },
    { id: 'PENDING', label: 'ממתינים' },
    { id: 'PAID', label: 'שולמו' },
];

export default function Ledger() {
    const [donations, setDonations] = useState([]);
    const [loading, setLoading] = useState(true);

    // UI State
    const [showList, setShowList] = useState(true);
    const [statusFilter, setStatusFilter] = useState('ALL');

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedDonation, setSelectedDonation] = useState(null);
    const [paymentMethod, setPaymentMethod] = useState('NONE');

    const fetchDonations = useCallback(async () => {
        try {
            const res = await axios.get('/donations');
            setDonations(res.data || []);
        } catch (error) {
            console.error('Error fetching ledger', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchDonations();
    }, [fetchDonations]);

    useDataRefresh(useMemo(() => ({ donations: fetchDonations }), [fetchDonations]));

    const openPaymentModal = (donation) => {
        setSelectedDonation(donation);
        setPaymentMethod(donation.paymentMethod !== 'NONE' ? donation.paymentMethod : 'CASH');
        setIsModalOpen(true);
    };

    const markAsPaid = async () => {
        if (!selectedDonation) return;
        try {
            await axios.put(`/donations/${selectedDonation.id}/status`, {
                status: 'PAID',
                paymentMethod: paymentMethod
            });
            setIsModalOpen(false);
            fetchDonations();
            triggerDataRefresh('donations');
        } catch (error) {
            console.error('Error updating status', error);
        }
    };

    const handleExportCSV = () => {
        const headers = ['שם מתפלל', 'תיאור תרומה', 'סכום', 'סטטוס', 'אמצעי תשלום', 'תאריך'];

        const rows = filteredDonations.map(d => {
            const name = `${d.member?.firstName || ''} ${d.member?.lastName || ''}`.trim();
            const desc = d.description || '';
            const amount = d.amount;
            const status = STATUS_BADGES[d.status]?.label || d.status;
            const method = PAYMENT_METHODS[d.paymentMethod] || d.paymentMethod;
            const date = format(new Date(d.createdAt), 'dd/MM/yyyy');
            return [name, desc, amount, status, method, date].map(col => `"${col}"`).join(',');
        });

        const csvContent = '\uFEFF' + headers.join(',') + '\n' + rows.join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `donations_export_${format(new Date(), 'yyyyMMdd')}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    // --- Stats ---
    const totalPending = donations.filter(d => d.status === 'PENDING' || d.status === 'PARTIAL').reduce((s, d) => s + d.amount, 0);
    const totalPaid = donations.filter(d => d.status === 'PAID').reduce((s, d) => s + d.amount, 0);
    const pendingCount = donations.filter(d => d.status === 'PENDING' || d.status === 'PARTIAL').length;
    const paidCount = donations.filter(d => d.status === 'PAID').length;

    // --- Filtered List ---
    const filteredDonations = statusFilter === 'ALL'
        ? donations
        : statusFilter === 'PENDING'
            ? donations.filter(d => d.status === 'PENDING' || d.status === 'PARTIAL')
            : donations.filter(d => d.status === statusFilter);

    if (loading) return <div className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-zinc-500">טוען נתונים...</div>;

    return (
        <div className="py-6 md:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-screen flex flex-col">
            {/* Header */}
            <div className="sm:flex sm:items-center mb-8">
                <div className="sm:flex-auto">
                    <div className="flex items-center gap-4 mb-2">
                        <div className="p-3 bg-indigo-500/10 rounded-xl ring-1 ring-indigo-500/20">
                            <Wallet className="w-8 h-8 text-indigo-400" />
                        </div>
                        <TextScrollReveal textClassName="text-4xl font-black text-zinc-100 tracking-tight" blurStrength={2}>
                            המתנה לתשלום
                        </TextScrollReveal>
                    </div>
                    <p className="mt-2 text-lg text-zinc-400">
                        רשימת כלל התרומות והחלוקה לפי סטטוס תשלום ומתפללים.
                    </p>
                </div>
            </div>

            {/* Stats Bar */}
            <ScrollReveal>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
                    <div className="bg-zinc-900/60 border border-white/5 rounded-2xl p-5">
                        <div className="text-xs font-bold text-zinc-500 mb-2">סה״כ רשומות</div>
                        <div className="text-2xl font-black text-white">{donations.length}</div>
                    </div>
                    <div className="bg-zinc-900/60 border border-white/5 rounded-2xl p-5">
                        <div className="text-xs font-bold text-rose-400 mb-2">ממתינים לתשלום</div>
                        <div className="text-2xl font-black text-rose-400">₪{totalPending.toLocaleString()}</div>
                        <div className="text-xs text-zinc-500 mt-1">{pendingCount} רשומות</div>
                    </div>
                    <div className="bg-zinc-900/60 border border-white/5 rounded-2xl p-5">
                        <div className="text-xs font-bold text-emerald-400 mb-2">שולם</div>
                        <div className="text-2xl font-black text-emerald-400">₪{totalPaid.toLocaleString()}</div>
                        <div className="text-xs text-zinc-500 mt-1">{paidCount} רשומות</div>
                    </div>
                    <div className="bg-zinc-900/60 border border-white/5 rounded-2xl p-5">
                        <div className="text-xs font-bold text-zinc-500 mb-2">אחוז גבייה</div>
                        <div className="text-2xl font-black text-white">
                            {(totalPending + totalPaid) > 0 ? Math.round((totalPaid / (totalPending + totalPaid)) * 100) : 0}%
                        </div>
                    </div>
                </div>
            </ScrollReveal>

            {/* Controls Bar */}
            <div className="flex flex-col sm:flex-row sm:flex-wrap items-start sm:items-center gap-3 sm:gap-4 mb-6">
                {/* Toggle List */}
                <button
                    onClick={() => setShowList(!showList)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-zinc-300 bg-zinc-800 border border-white/10 hover:bg-zinc-700 transition-all"
                >
                    {showList ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    {showList ? 'הסתר רשימה' : 'הצג רשימה'}
                </button>

                {/* Status Filter */}
                <div className="flex items-center gap-2 bg-zinc-900 rounded-xl p-1 border border-white/10">
                    <Filter className="w-4 h-4 text-zinc-500 mr-1 ml-2" />
                    {FILTER_OPTIONS.map(opt => (
                        <button
                            key={opt.id}
                            onClick={() => setStatusFilter(opt.id)}
                            className={clsx(
                                "px-4 py-1.5 rounded-lg text-xs font-bold transition-all",
                                statusFilter === opt.id
                                    ? 'bg-indigo-600 text-white shadow-lg'
                                    : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
                            )}
                        >
                            {opt.label}
                        </button>
                    ))}
                </div>

                <div className="flex flex-col sm:flex-row sm:mr-auto items-start sm:items-center gap-3 sm:gap-4 w-full sm:w-auto">
                    <span className="text-xs text-zinc-500 font-medium">
                        מציג {filteredDonations.length} מתוך {donations.length}
                    </span>
                    <button
                        onClick={handleExportCSV}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/20 transition-all"
                    >
                        <Download className="w-4 h-4" />
                        ייצא ל-CSV
                    </button>
                </div>
            </div>

            {/* List */}
            {showList && (
                <div className="relative flex-1 h-[350px] sm:h-[400px] max-h-[50vh] rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl border border-white/5 bg-zinc-900/30 backdrop-blur-3xl pt-4 sm:pt-6 pb-12 px-2 sm:px-6">
                    {!filteredDonations || filteredDonations.length === 0 ? (
                        <div className="flex h-full items-center justify-center text-zinc-500 font-medium text-lg py-16">
                            {statusFilter === 'ALL' ? 'אין נתונים להצגה' : `אין רשומות בסטטוס "${FILTER_OPTIONS.find(o => o.id === statusFilter)?.label}"`}
                        </div>
                    ) : (
                        <ScrollStack
                            itemDistance={16}
                            itemStackDistance={8}
                            stackPosition="5%"
                            scaleEndPosition="5%"
                            blurAmount={1}
                            baseScale={0.95}
                            useWindowScroll={false}
                            className="h-full px-2"
                        >
                            {filteredDonations.map((donation, i) => (
                                <ScrollStackItem key={donation.id}>
                                    <div
                                        className="bg-zinc-950 relative overflow-hidden border border-white/10 rounded-2xl shadow-xl transition-all duration-300 hover:scale-[1.02]"
                                        style={{ animation: `slideUp 0.4s ease-out ${i * 0.05}s both` }}
                                    >
                                        <div className="absolute inset-0 z-0 bg-zinc-800/20"></div>
                                        <div className="relative z-10 flex flex-col gap-4 p-4 sm:p-6 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
                                            <div className="flex-1">
                                                <h3 className="text-lg sm:text-2xl font-black text-white">
                                                    {donation.member?.firstName} {donation.member?.lastName || ''}
                                                </h3>
                                                <p className="text-zinc-400 mt-1 sm:mt-2 text-sm sm:text-lg font-medium">{donation.description}</p>
                                                <div className="text-sm text-zinc-500 mt-3 flex items-center gap-2 font-mono">
                                                    <span className="bg-black/30 px-3 py-1 rounded-full border border-white/5">
                                                        תאריך חיוב: {format(new Date(donation.createdAt), 'dd/MM/yyyy')}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="flex items-center justify-between sm:flex-col sm:items-end gap-3 sm:gap-4 border-t border-white/10 sm:border-t-0 sm:border-r sm:pr-6 pt-3 sm:pt-0">
                                                <div className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                                                    ₪{donation.amount.toLocaleString()}
                                                </div>
                                                <span className={clsx(
                                                    STATUS_BADGES[donation.status].class,
                                                    'inline-flex items-center rounded-full px-4 py-1.5 text-sm font-bold ring-1 ring-inset shadow-inner'
                                                )}>
                                                    {STATUS_BADGES[donation.status].label}
                                                </span>
                                            </div>

                                            <div className="mt-4 sm:mt-0 sm:mr-8 flex-shrink-0">
                                                {donation.status !== 'PAID' ? (
                                                    <button
                                                        onClick={() => openPaymentModal(donation)}
                                                        className="w-full sm:w-auto text-indigo-300 hover:text-white hover:bg-indigo-600 hover:ring-indigo-500 bg-indigo-500/10 ring-1 ring-indigo-500/30 px-6 py-3 rounded-xl font-bold flex items-center justify-center gap-3 transition-all duration-300 shadow-lg shadow-indigo-900/20 active:scale-95"
                                                    >
                                                        <CheckCircle2 className="w-6 h-6" /> סמן כמשולם
                                                    </button>
                                                ) : (
                                                    <span className="text-emerald-400 font-bold flex items-center justify-center gap-2 bg-emerald-500/10 ring-1 ring-emerald-500/20 px-6 py-3 rounded-xl shadow-inner">
                                                        <CircleDollarSign className="w-6 h-6" /> {PAYMENT_METHODS[donation.paymentMethod]}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </ScrollStackItem>
                            ))}
                        </ScrollStack>
                    )}
                </div>
            )}

            {/* Payment Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 w-screen overflow-y-auto backdrop-blur-md">
                    <div className="fixed inset-0 bg-black/60 transition-opacity" onClick={() => setIsModalOpen(false)}></div>
                    <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
                        <div className="relative transform overflow-hidden rounded-3xl bg-zinc-900 border border-white/10 text-right shadow-2xl shadow-black/50 transition-all sm:my-8 sm:w-full sm:max-w-lg">
                            <div className="bg-zinc-900 px-6 pb-6 pt-8">
                                <div className="sm:flex sm:items-start flex-row-reverse border-b border-white/10 pb-6 mb-6">
                                    <div className="mt-3 text-center sm:ml-4 sm:mt-0 sm:text-right">
                                        <h3 className="text-2xl font-black leading-6 text-white">קבלת תשלום</h3>
                                        <div className="mt-4">
                                            <p className="text-base text-zinc-400">
                                                סמן תרומה כמשולמת על סך
                                                <span className="font-black text-emerald-400 mx-2 text-lg">₪{selectedDonation?.amount}</span>
                                                עבור <span className="font-bold text-zinc-200">{selectedDonation?.member?.firstName}</span>.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                                <div className="mt-2">
                                    <label className="block text-sm font-bold leading-6 text-zinc-300">אמצעי תשלום</label>
                                    <select
                                        className="mt-3 block w-full rounded-xl border-0 py-3 pl-3 pr-10 text-white ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-indigo-500 bg-zinc-950 sm:text-base font-medium transition-shadow hover:ring-white/20"
                                        value={paymentMethod}
                                        onChange={(e) => setPaymentMethod(e.target.value)}
                                    >
                                        <option value="CASH">מזומן</option>
                                        <option value="BIT">ביט / פייבוקס</option>
                                        <option value="TRANSFER">העברה בנקאית</option>
                                        <option value="CREDIT">אשראי</option>
                                        <option value="CHECK">צ'ק</option>
                                    </select>
                                </div>
                            </div>
                            <div className="bg-zinc-950/50 px-6 py-5 sm:flex sm:flex-row-reverse border-t border-white/5 gap-3">
                                <button type="button" onClick={markAsPaid} className="inline-flex w-full justify-center rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-lg hover:bg-indigo-500 sm:w-auto transition-all active:scale-95 border border-indigo-500/50">
                                    אשר ושמור
                                </button>
                                <button type="button" onClick={() => setIsModalOpen(false)} className="mt-3 inline-flex w-full justify-center rounded-xl bg-zinc-800 px-5 py-3 text-sm font-bold text-white shadow-sm ring-1 ring-inset ring-white/10 hover:bg-zinc-700 sm:mt-0 sm:w-auto transition-all">
                                    ביטול
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <style>{`
                @keyframes slideUp {
                    from { opacity: 0; transform: translateY(20px) scale(0.95); }
                    to { opacity: 1; transform: translateY(0) scale(1); }
                }
            `}</style>
        </div>
    );
}
