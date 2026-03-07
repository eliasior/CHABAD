import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { LayoutGrid, Armchair, CheckCircle, Clock, Plus, X, Trash2, BarChart3, Users, DollarSign, AlertTriangle } from 'lucide-react';
import clsx from 'clsx';
import { ScrollReveal } from '../components/animations/ScrollReveal';
import TextScrollReveal from '../components/animations/TextScrollReveal';
import { triggerDataRefresh } from '../hooks/useDataRefresh';

export default function SeatingChart() {
    const { user } = useContext(AuthContext);
    const [seats, setSeats] = useState([]);
    const [members, setMembers] = useState([]);
    const [loading, setLoading] = useState(true);

    // Grid Generation State
    const [gridConfig, setGridConfig] = useState({ rows: 10, seatsPerRow: 12, defaultPrice: 100 });

    // Seat Management Modal State
    const [selectedSeat, setSelectedSeat] = useState(null);
    const [seatModalOpen, setSeatModalOpen] = useState(false);
    const [seatForm, setSeatForm] = useState({ memberId: '', status: '', price: 0, autoCreateDebt: false });

    // Reset Confirmation State
    const [showResetConfirm, setShowResetConfirm] = useState(false);
    const [resetting, setResetting] = useState(false);

    const fetchData = async () => {
        try {
            const [seatsRes, membersRes] = await Promise.all([
                axios.get('/seats'),
                axios.get('/members')
            ]);
            setSeats(seatsRes.data);
            setMembers(membersRes.data);
        } catch (error) {
            console.error("Error fetching seating data", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleGenerateGrid = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post('/seats/generate', gridConfig);
            setSeats(res.data);
        } catch (error) {
            console.error("Error generating seats grid", error);
        }
    };

    const handleClearGrid = async () => {
        setResetting(true);
        try {
            await axios.delete('/seats/clear');
            setSeats([]);
            setShowResetConfirm(false);
        } catch (error) {
            console.error("Error clearing seats grid", error);
        } finally {
            setResetting(false);
        }
    };

    const openSeatModal = (seat) => {
        setSelectedSeat(seat);
        setSeatForm({
            memberId: seat.memberId || '',
            status: seat.status,
            price: seat.price,
            autoCreateDebt: false
        });
        setSeatModalOpen(true);
    };

    const handleUpdateSeat = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                ...seatForm,
                memberId: seatForm.memberId === '' ? null : seatForm.memberId,
                price: Number(seatForm.price)
            };
            const res = await axios.put(`/seats/${selectedSeat.id}`, payload);

            // Auto-Create Debt (Donation record) if checkbox is checked and a member is assigned
            if (seatForm.autoCreateDebt && seatForm.memberId && seatForm.memberId !== '') {
                const donationStatus = seatForm.status === 'PAID' ? 'PAID' : 'PENDING';
                const memberObj = members.find(m => m.id === seatForm.memberId);
                const memberName = memberObj ? `${memberObj.firstName} ${memberObj.lastName || ''}`.trim() : '';
                try {
                    await axios.post('/donations/bulk', {
                        donations: [{
                            memberId: seatForm.memberId,
                            amount: Number(seatForm.price),
                            description: `רכישת מושב ${selectedSeat.row}${selectedSeat.number} במפת הושבה` + (memberName ? ` - ${memberName}` : ''),
                            status: donationStatus
                        }]
                    });
                } catch (err) {
                    console.error("Error auto-creating debt for seat", err);
                }
            }

            // Update local state
            setSeats(seats.map(s => s.id === selectedSeat.id ? res.data : s));
            setSeatModalOpen(false);
            triggerDataRefresh('donations');
        } catch (error) {
            console.error("Error updating seat", error);
        }
    };

    if (loading) return <div className="py-24 text-center text-zinc-500">טוען מפת הושבה...</div>;

    // Group seats by row for rendering
    const rows = {};
    seats.forEach(seat => {
        if (!rows[seat.row]) rows[seat.row] = [];
        rows[seat.row].push(seat);
    });

    const hasSeats = seats.length > 0;

    // --- Analytics Calculations ---
    const totalSeats = seats.length;
    const availableSeats = seats.filter(s => s.status === 'AVAILABLE').length;
    const reservedSeats = seats.filter(s => s.status === 'RESERVED').length;
    const paidSeats = seats.filter(s => s.status === 'PAID').length;
    const occupiedSeats = reservedSeats + paidSeats;
    const occupancyPercent = totalSeats > 0 ? Math.round((occupiedSeats / totalSeats) * 100) : 0;
    const expectedRevenue = seats.filter(s => s.status === 'RESERVED' || s.status === 'PAID').reduce((sum, s) => sum + s.price, 0);
    const collectedRevenue = seats.filter(s => s.status === 'PAID').reduce((sum, s) => sum + s.price, 0);

    // Find members who already have a seat assigned
    const membersWithSeats = new Set(seats.filter(s => s.memberId).map(s => s.memberId));

    return (
        <div className="py-6 md:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <ScrollReveal>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 pb-6 border-b border-zinc-800">
                    <div>
                        <TextScrollReveal textClassName="text-2xl sm:text-4xl md:text-5xl font-black bg-gradient-to-l from-indigo-400 to-purple-400 bg-clip-text text-transparent tracking-tighter" blurStrength={2}>
                            מפת הושבה אינטראקטיבית
                        </TextScrollReveal>
                        <p className="mt-4 text-zinc-400 font-medium">ניהול מקומות ישיבה וימים נוראים עבור {user?.synagogueName}</p>
                    </div>
                    {hasSeats && (
                        <button
                            onClick={() => setShowResetConfirm(true)}
                            className="mt-4 sm:mt-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-red-400 bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 hover:text-red-300 transition-all"
                        >
                            <Trash2 className="w-4 h-4" /> מחק ובנה מחדש
                        </button>
                    )}
                </div>
            </ScrollReveal>

            {/* Analytics Bar */}
            {hasSeats && (
                <ScrollReveal>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
                        {/* Occupancy */}
                        <div className="bg-zinc-900/60 backdrop-blur-sm border border-white/5 rounded-2xl p-5 flex flex-col gap-3">
                            <div className="flex items-center gap-2 text-zinc-400 text-xs font-bold">
                                <Users className="w-4 h-4 text-indigo-400" /> תפוסה
                            </div>
                            <div className="text-2xl font-black text-white">{occupiedSeats} <span className="text-sm font-medium text-zinc-500">/ {totalSeats}</span></div>
                            <div className="w-full bg-zinc-800 rounded-full h-2 overflow-hidden">
                                <div className="h-full rounded-full bg-gradient-to-l from-indigo-500 to-purple-500 transition-all duration-700" style={{ width: `${occupancyPercent}%` }}></div>
                            </div>
                            <div className="text-xs text-zinc-500 font-medium">{occupancyPercent}% תפוס</div>
                        </div>

                        {/* Available */}
                        <div className="bg-zinc-900/60 backdrop-blur-sm border border-white/5 rounded-2xl p-5 flex flex-col gap-3">
                            <div className="flex items-center gap-2 text-zinc-400 text-xs font-bold">
                                <Armchair className="w-4 h-4 text-zinc-500" /> מושבים פנויים
                            </div>
                            <div className="text-2xl font-black text-white">{availableSeats}</div>
                            <div className="flex gap-3 text-xs">
                                <span className="text-amber-400 font-semibold">{reservedSeats} שמורים</span>
                                <span className="text-emerald-400 font-semibold">{paidSeats} שולמו</span>
                            </div>
                        </div>

                        {/* Expected Revenue */}
                        <div className="bg-zinc-900/60 backdrop-blur-sm border border-white/5 rounded-2xl p-5 flex flex-col gap-3">
                            <div className="flex items-center gap-2 text-zinc-400 text-xs font-bold">
                                <BarChart3 className="w-4 h-4 text-amber-400" /> הכנסה צפויה
                            </div>
                            <div className="text-2xl font-black text-white">₪{expectedRevenue.toLocaleString()}</div>
                            <div className="text-xs text-zinc-500 font-medium">ממושבים שמורים + שולמו</div>
                        </div>

                        {/* Collected Revenue */}
                        <div className="bg-zinc-900/60 backdrop-blur-sm border border-white/5 rounded-2xl p-5 flex flex-col gap-3">
                            <div className="flex items-center gap-2 text-zinc-400 text-xs font-bold">
                                <DollarSign className="w-4 h-4 text-emerald-400" /> גבייה בפועל
                            </div>
                            <div className="text-2xl font-black text-emerald-400">₪{collectedRevenue.toLocaleString()}</div>
                            <div className="text-xs text-zinc-500 font-medium">
                                {expectedRevenue > 0 ? `${Math.round((collectedRevenue / expectedRevenue) * 100)}% מהצפי` : 'טרם נרשמו הכנסות'}
                            </div>
                        </div>
                    </div>
                </ScrollReveal>
            )}

            {!hasSeats ? (
                <ScrollReveal className="bg-zinc-900/50 backdrop-blur-sm p-12 rounded-[40px] border border-white/5 text-center shadow-2xl">
                    <LayoutGrid className="w-20 h-20 text-indigo-500 mx-auto mb-6 opacity-50" />
                    <h3 className="text-2xl font-black text-white mb-4">טרם הוגדרה מפת הושבה</h3>
                    <p className="text-zinc-400 max-w-lg mx-auto mb-8">
                        בנה את מפת בית הכנסת בלחיצת כפתור. הגדר את מספר השורות, הכיסאות בכל שורה, ומחיר ברירת מחדל לכל כיסא.
                    </p>
                    <form onSubmit={handleGenerateGrid} className="max-w-md mx-auto bg-zinc-950 p-6 rounded-3xl border border-white/5 space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-zinc-500 mb-1">מספר שורות</label>
                                <input type="number" required min="1" max="50" value={gridConfig.rows} onChange={e => setGridConfig({ ...gridConfig, rows: Number(e.target.value) })} className="block w-full rounded-xl border-0 py-2 px-3 text-white ring-1 ring-inset ring-white/10 bg-zinc-900 focus:ring-2 focus:ring-indigo-500 text-sm focus:outline-none" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-zinc-500 mb-1">כיסאות בשורה</label>
                                <input type="number" required min="1" max="50" value={gridConfig.seatsPerRow} onChange={e => setGridConfig({ ...gridConfig, seatsPerRow: Number(e.target.value) })} className="block w-full rounded-xl border-0 py-2 px-3 text-white ring-1 ring-inset ring-white/10 bg-zinc-900 focus:ring-2 focus:ring-indigo-500 text-sm focus:outline-none" />
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-zinc-500 mb-1">מחיר כיסא (ברירת מחדל)</label>
                            <input type="number" required min="0" value={gridConfig.defaultPrice} onChange={e => setGridConfig({ ...gridConfig, defaultPrice: Number(e.target.value) })} className="block w-full rounded-xl border-0 py-2 px-3 text-white ring-1 ring-inset ring-white/10 bg-zinc-900 focus:ring-2 focus:ring-indigo-500 text-sm focus:outline-none" />
                        </div>
                        <button type="submit" className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-all cursor-pointer">
                            <Plus className="w-4 h-4" /> צור מפת הושבה
                        </button>
                    </form>
                </ScrollReveal>
            ) : (
                <div className="bg-zinc-900/30 backdrop-blur-md border border-white/5 rounded-2xl sm:rounded-3xl p-4 sm:p-8 overflow-x-auto custom-scrollbar" style={{ WebkitOverflowScrolling: 'touch' }}>

                    {/* Legend */}
                    <div className="flex flex-wrap gap-3 sm:gap-6 mb-8 sm:mb-12 justify-center border-b border-white/5 pb-4 sm:pb-6">
                        <div className="flex items-center gap-2"><div className="w-4 h-4 rounded-full bg-zinc-800 border-2 border-zinc-600"></div><span className="text-zinc-400 text-sm">פנוי</span></div>
                        <div className="flex items-center gap-2"><div className="w-4 h-4 rounded-full bg-amber-500/20 border-2 border-amber-500 glow-amber"></div><span className="text-amber-400 text-sm">שמור</span></div>
                        <div className="flex items-center gap-2"><div className="w-4 h-4 rounded-full bg-emerald-500/20 border-2 border-emerald-500 glow-emerald"></div><span className="text-emerald-400 text-sm">שולם</span></div>
                    </div>

                    {/* Aron Kodesh Marker */}
                    <div className="w-full max-w-3xl mx-auto h-7 sm:h-8 bg-zinc-800 border-2 border-zinc-700 rounded-lg mb-8 sm:mb-12 flex items-center justify-center shadow-[0_0_15px_rgba(255,255,255,0.05)]">
                        <span className="text-zinc-500 text-xs tracking-[0.3em] font-black">ארון הקודש</span>
                    </div>

                    {/* Grid */}
                    <div className="flex flex-col gap-4 sm:gap-6 max-w-5xl mx-auto items-center">
                        {Object.keys(rows).sort().map(rowLabel => (
                            <div key={rowLabel} className="flex gap-4 items-center justify-center w-full">
                                <div className="w-8 text-center text-zinc-500 font-bold hidden sm:block">{rowLabel}</div>
                                <div className="flex gap-1 sm:gap-2 justify-center flex-wrap">
                                    {rows[rowLabel].sort((a, b) => a.number - b.number).map(seat => {
                                        const isAvailable = seat.status === 'AVAILABLE';
                                        const isReserved = seat.status === 'RESERVED';
                                        const isPaid = seat.status === 'PAID';
                                        const memberName = seat.member ? `${seat.member.firstName} ${seat.member.lastName || ''}`.trim() : null;

                                        return (
                                            <div key={seat.id} className="relative group">
                                                <button
                                                    onClick={() => openSeatModal(seat)}
                                                    className={clsx(
                                                        "w-10 h-12 sm:w-12 sm:h-14 rounded-t-lg rounded-b-sm border-2 flex flex-col items-center justify-center transition-all duration-300 relative cursor-pointer",
                                                        isAvailable && "bg-zinc-800/50 border-zinc-700 hover:border-indigo-400 hover:bg-zinc-700/50",
                                                        isReserved && "bg-amber-500/10 border-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.2)] hover:bg-amber-500/20",
                                                        isPaid && "bg-emerald-500/10 border-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.2)] hover:bg-emerald-500/20"
                                                    )}
                                                >
                                                    <div className="text-[10px] font-black text-white/50 mb-1">{seat.row}{seat.number}</div>
                                                    <Armchair className={clsx(
                                                        "w-5 h-5",
                                                        isAvailable && "text-zinc-600",
                                                        isReserved && "text-amber-400",
                                                        isPaid && "text-emerald-400"
                                                    )} />
                                                </button>
                                                {/* Enhanced Tooltip */}
                                                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-zinc-800 border border-white/10 rounded-xl text-xs text-white shadow-xl opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-30">
                                                    <div className="font-black text-indigo-400 mb-1">מושב {seat.row}{seat.number}</div>
                                                    {memberName ? (
                                                        <>
                                                            <div className="text-zinc-300">{memberName}</div>
                                                            <div className="text-zinc-500">₪{seat.price.toLocaleString()} • {isReserved ? 'שמור' : isPaid ? 'שולם' : 'פנוי'}</div>
                                                        </>
                                                    ) : (
                                                        <div className="text-zinc-500">פנוי • ₪{seat.price.toLocaleString()}</div>
                                                    )}
                                                    <div className="absolute top-full left-1/2 -translate-x-1/2 w-2 h-2 bg-zinc-800 border-r border-b border-white/10 rotate-45 -mt-1"></div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                                <div className="w-8 text-center text-zinc-500 font-bold hidden sm:block">{rowLabel}</div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Seat Management Modal */}
            {seatModalOpen && selectedSeat && (
                <div className="fixed inset-0 z-50 w-screen overflow-y-auto backdrop-blur-md flex min-h-full items-center justify-center p-4">
                    <div className="fixed inset-0 bg-black/60 transition-opacity" onClick={() => setSeatModalOpen(false)}></div>
                    <div className="relative transform overflow-hidden rounded-3xl bg-zinc-900 border border-white/10 text-right shadow-2xl transition-all sm:w-full sm:max-w-md p-6">

                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-2xl font-black text-white flex items-center gap-3">
                                <Armchair className="w-6 h-6 text-indigo-400" />
                                מושב {selectedSeat.row}{selectedSeat.number}
                            </h3>
                            <button onClick={() => setSeatModalOpen(false)} className="text-zinc-500 hover:text-white"><X className="w-5 h-5" /></button>
                        </div>

                        <form onSubmit={handleUpdateSeat} className="space-y-5">
                            <div>
                                <label className="block text-sm font-bold text-zinc-400 mb-1">משוייך למתפלל</label>
                                <select
                                    value={seatForm.memberId}
                                    onChange={e => setSeatForm({ ...seatForm, memberId: e.target.value })}
                                    className="block w-full rounded-xl border-0 py-2.5 px-3 text-white ring-1 ring-inset ring-white/10 bg-zinc-950 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                >
                                    <option value="">-- ללא שיוך / פנוי --</option>
                                    {members.map(m => (
                                        <option key={m.id} value={m.id}>
                                            {m.firstName} {m.lastName}{membersWithSeats.has(m.id) && m.id !== (selectedSeat.memberId || '') ? ' (כבר משוייך למושב)' : ''}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-zinc-400 mb-1">סטטוס תשלום / שמירה</label>
                                <div className="grid grid-cols-3 gap-3">
                                    <label className={clsx(
                                        "cursor-pointer rounded-xl border flex flex-col items-center justify-center py-3 gap-2 transition-all",
                                        seatForm.status === 'AVAILABLE' ? 'border-zinc-400 bg-zinc-800' : 'border-white/10 bg-zinc-950 hover:bg-zinc-800/50'
                                    )}>
                                        <input type="radio" name="status" value="AVAILABLE" className="hidden" checked={seatForm.status === 'AVAILABLE'} onChange={e => setSeatForm({ ...seatForm, status: e.target.value })} />
                                        <div className="w-3 h-3 rounded-full bg-zinc-500"></div>
                                        <span className="text-xs font-bold text-zinc-300">פנוי</span>
                                    </label>

                                    <label className={clsx(
                                        "cursor-pointer rounded-xl border flex flex-col items-center justify-center py-3 gap-2 transition-all",
                                        seatForm.status === 'RESERVED' ? 'border-amber-500 bg-amber-500/10' : 'border-white/10 bg-zinc-950 hover:bg-zinc-800/50'
                                    )}>
                                        <input type="radio" name="status" value="RESERVED" className="hidden" checked={seatForm.status === 'RESERVED'} onChange={e => setSeatForm({ ...seatForm, status: e.target.value })} />
                                        <Clock className="w-4 h-4 text-amber-500" />
                                        <span className="text-xs font-bold text-amber-500">שמור</span>
                                    </label>

                                    <label className={clsx(
                                        "cursor-pointer rounded-xl border flex flex-col items-center justify-center py-3 gap-2 transition-all",
                                        seatForm.status === 'PAID' ? 'border-emerald-500 bg-emerald-500/10' : 'border-white/10 bg-zinc-950 hover:bg-zinc-800/50'
                                    )}>
                                        <input type="radio" name="status" value="PAID" className="hidden" checked={seatForm.status === 'PAID'} onChange={e => setSeatForm({ ...seatForm, status: e.target.value })} />
                                        <CheckCircle className="w-4 h-4 text-emerald-500" />
                                        <span className="text-xs font-bold text-emerald-500">שולם</span>
                                    </label>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-zinc-400 mb-1">מחיר הכיסא</label>
                                <input
                                    type="number"
                                    value={seatForm.price}
                                    onChange={e => setSeatForm({ ...seatForm, price: e.target.value })}
                                    className="block w-full rounded-xl border-0 py-2.5 px-3 text-white ring-1 ring-inset ring-white/10 bg-zinc-950 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                />
                            </div>

                            {/* Auto Debt Sync Checkbox */}
                            {seatForm.memberId && seatForm.status !== 'AVAILABLE' && (
                                <div className="bg-indigo-500/5 border border-indigo-500/20 rounded-xl p-4">
                                    <label className="flex items-start gap-3 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={seatForm.autoCreateDebt}
                                            onChange={e => setSeatForm({ ...seatForm, autoCreateDebt: e.target.checked })}
                                            className="mt-1 w-4 h-4 rounded border-zinc-600 text-indigo-600 focus:ring-indigo-500 bg-zinc-900 cursor-pointer"
                                        />
                                        <div>
                                            <span className="text-sm font-bold text-indigo-300">צור רישום אוטומטי למתפלל</span>
                                            <p className="text-xs text-zinc-500 mt-1">
                                                {seatForm.status === 'PAID'
                                                    ? 'תיווצר קבלה בסטטוס "שולם" בעמוד המתנה לתשלום.'
                                                    : 'ייווצר חיוב בסטטוס "ממתין לתשלום" בעמוד המתנה לתשלום.'}
                                            </p>
                                        </div>
                                    </label>
                                </div>
                            )}

                            <div className="pt-4 flex gap-3">
                                <button type="button" onClick={() => setSeatModalOpen(false)} className="flex-1 py-2 rounded-xl font-bold bg-zinc-800 text-zinc-300 hover:bg-zinc-700 transition-colors">ביטול</button>
                                <button type="submit" className="flex-[2] py-2 rounded-xl font-bold bg-indigo-600 text-white hover:bg-indigo-700 transition-colors">שמור שינויים</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Reset Confirmation Modal */}
            {showResetConfirm && (
                <div className="fixed inset-0 z-50 w-screen overflow-y-auto backdrop-blur-md flex min-h-full items-center justify-center p-4">
                    <div className="fixed inset-0 bg-black/60 transition-opacity" onClick={() => setShowResetConfirm(false)}></div>
                    <div className="relative transform overflow-hidden rounded-3xl bg-zinc-900 border border-red-500/20 text-right shadow-2xl transition-all sm:w-full sm:max-w-sm p-6">
                        <div className="flex flex-col items-center text-center gap-4">
                            <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center">
                                <AlertTriangle className="w-8 h-8 text-red-400" />
                            </div>
                            <h3 className="text-xl font-black text-white">מחיקת מפת הושבה</h3>
                            <p className="text-zinc-400 text-sm">
                                פעולה זו תמחק את כל המושבים הקיימים (<span className="font-bold text-white">{totalSeats} מושבים</span>) כולל כל השיוכים והנתונים.
                                לא ניתן לבטל פעולה זו.
                            </p>
                            <div className="flex gap-3 w-full mt-2">
                                <button
                                    onClick={() => setShowResetConfirm(false)}
                                    className="flex-1 py-2.5 rounded-xl font-bold bg-zinc-800 text-zinc-300 hover:bg-zinc-700 transition-colors"
                                >
                                    ביטול
                                </button>
                                <button
                                    onClick={handleClearGrid}
                                    disabled={resetting}
                                    className="flex-1 py-2.5 rounded-xl font-bold bg-red-600 text-white hover:bg-red-700 transition-colors disabled:opacity-50"
                                >
                                    {resetting ? 'מוחק...' : 'מחק הכל'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
