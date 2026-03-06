import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams } from 'react-router-dom';
import { format } from 'date-fns';
import { Flame, Heart, Clock, Calendar, Info } from 'lucide-react';
import clsx from 'clsx';
import TextScrollReveal from '../components/animations/TextScrollReveal';

export default function DigitalBoard() {
    const { synagogueId } = useParams();
    const [boardData, setBoardData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [currentTime, setCurrentTime] = useState(new Date());

    // Auto-refresh data every 5 minutes
    useEffect(() => {
        const fetchBoardData = async () => {
            try {
                const res = await axios.get(`/public/board/${synagogueId}`);
                setBoardData(res.data);
            } catch (error) {
                console.error('Failed to fetch public board data', error);
            } finally {
                setLoading(false);
            }
        };

        fetchBoardData();
        const dataInterval = setInterval(fetchBoardData, 5 * 60 * 1000);
        return () => clearInterval(dataInterval);
    }, [synagogueId]);

    // Live clock
    useEffect(() => {
        const timeInterval = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timeInterval);
    }, []);

    // Auto-scroll the main content container
    useEffect(() => {
        const scrollContainer = document.getElementById('board-scroll-container');
        if (!scrollContainer) return;

        let scrollSpeed = 1;
        let scrollDirection = 1;

        const autoScroll = setInterval(() => {
            if (scrollContainer.scrollTop + scrollContainer.clientHeight >= scrollContainer.scrollHeight) {
                // Wait briefly at the bottom, then snap to top
                setTimeout(() => { scrollContainer.scrollTop = 0; }, 3000);
            } else {
                scrollContainer.scrollTop += scrollSpeed;
            }
        }, 50);

        return () => clearInterval(autoScroll);
    }, [loading, boardData]);

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center bg-zinc-950 text-white text-3xl font-black">
                <div className="animate-pulse">טוען נתונים...</div>
            </div>
        );
    }

    if (!boardData || !boardData.synagogue) {
        return (
            <div className="flex h-screen items-center justify-center bg-zinc-950 text-white text-3xl font-black text-rose-500">
                שגיאה בשליפת נתוני לוח הדיגיטלי.
            </div>
        );
    }

    const { synagogue, recentDonations, yahrzeits, zmanim } = boardData;

    return (
        <div className="flex flex-col h-screen overflow-hidden bg-zinc-950 text-white font-sans" dir="rtl">
            {/* Header / Top Bar */}
            <header className="flex-none flex items-center justify-between p-6 bg-zinc-900 border-b border-white/5 shadow-2xl relative z-10">
                <div className="flex items-center gap-6">
                    <img src="/vite.svg" alt="Logo" className="w-16 h-16 opacity-80" />
                    <div>
                        <h1 className="text-5xl font-black bg-gradient-to-l from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                            {synagogue.name}
                        </h1>
                        <p className="text-2xl text-zinc-400 mt-1 font-medium">{synagogue.address}</p>
                    </div>
                </div>
                <div className="text-left flex flex-col items-end">
                    <div className="text-6xl font-black tracking-tighter text-white">
                        {format(currentTime, 'HH:mm:ss')}
                    </div>
                    <div className="text-2xl text-zinc-400 mt-2 font-bold">
                        {format(currentTime, 'dd/MM/yyyy')}
                    </div>
                </div>
            </header>

            {/* Main Content Area */}
            <main className="flex-1 flex overflow-hidden">
                {/* Right Column: Zmanim (Static) */}
                <aside className="w-1/4 bg-zinc-900/50 border-l border-white/5 p-8 flex flex-col relative z-10 shadow-[20px_0_50px_rgba(0,0,0,0.5)]">
                    <div className="flex items-center gap-4 mb-8 border-b border-indigo-500/20 pb-4">
                        <Clock className="w-10 h-10 text-indigo-400" />
                        <h2 className="text-4xl font-black text-white">זמני היום</h2>
                    </div>
                    <div className="space-y-6 flex-1">
                        <div className="flex justify-between items-center bg-zinc-800/50 p-6 rounded-3xl border border-white/5 backdrop-blur-sm">
                            <span className="text-3xl font-bold text-zinc-300">שחרית</span>
                            <span className="text-4xl font-black text-indigo-300">{zmanim.shacharit}</span>
                        </div>
                        <div className="flex justify-between items-center bg-zinc-800/50 p-6 rounded-3xl border border-white/5 backdrop-blur-sm">
                            <span className="text-3xl font-bold text-zinc-300">מנחה</span>
                            <span className="text-4xl font-black text-indigo-300">{zmanim.mincha}</span>
                        </div>
                        <div className="flex justify-between items-center bg-zinc-800/50 p-6 rounded-3xl border border-white/5 backdrop-blur-sm">
                            <span className="text-3xl font-bold text-zinc-300">ערבית</span>
                            <span className="text-4xl font-black text-indigo-300">{zmanim.arvit}</span>
                        </div>
                        <div className="flex justify-between items-center bg-zinc-800/50 p-6 rounded-3xl border border-white/5 backdrop-blur-sm mt-12 bg-gradient-to-r from-indigo-500/10 to-purple-500/10">
                            <span className="text-3xl font-bold text-zinc-300">הדלקת נרות</span>
                            <span className="text-4xl font-black text-emerald-400">{zmanim.shabbatIn}</span>
                        </div>
                        <div className="flex justify-between items-center bg-zinc-800/50 p-6 rounded-3xl border border-white/5 backdrop-blur-sm bg-gradient-to-r from-purple-500/10 to-indigo-500/10">
                            <span className="text-3xl font-bold text-zinc-300">צאת השבת</span>
                            <span className="text-4xl font-black text-rose-400">{zmanim.shabbatOut}</span>
                        </div>
                    </div>
                </aside>

                {/* Left Column: Dynamic Scrolling Content */}
                <section
                    id="board-scroll-container"
                    className="w-3/4 p-12 overflow-y-auto custom-scrollbar no-scrollbar relative"
                    style={{ scrollBehavior: 'smooth' }}
                >
                    <div className="pb-96"> {/* Extra padding to allow scrolling past the end naturally */}
                        {/* Weekly Annoucements Mock */}
                        <div className="mb-16">
                            <div className="flex items-center gap-4 mb-6">
                                <Info className="w-12 h-12 text-blue-400" />
                                <h2 className="text-5xl font-black text-white">הודעות עמותה</h2>
                            </div>
                            <div className="bg-gradient-to-br from-blue-900/40 to-indigo-900/40 border border-blue-500/20 p-8 rounded-[40px] shadow-2xl">
                                <h3 className="text-4xl font-bold text-blue-200 mb-4">קידוש השבת</h3>
                                <p className="text-3xl text-zinc-300 leading-relaxed font-medium">
                                    הקידוש השבת נתרם ע״י משפחת כהן לעילוי נשמת סבם היקר. כל הציבור מוזמן לאחר התפילה לאולם השמחות התחתון.
                                </p>
                            </div>
                        </div>

                        {/* Recent Donations */}
                        {recentDonations && recentDonations.length > 0 && (
                            <div className="mb-16">
                                <div className="flex items-center gap-4 mb-6">
                                    <Heart className="w-12 h-12 text-rose-500" />
                                    <h2 className="text-5xl font-black text-white">תורמים אחרונים</h2>
                                </div>
                                <div className="grid grid-cols-2 gap-6">
                                    {recentDonations.map((donation, idx) => (
                                        <div key={donation.id} className="bg-zinc-900/80 p-6 rounded-[32px] border border-white/5 flex items-center justify-between shadow-xl">
                                            <div className="text-3xl font-bold text-white">
                                                {donation.member ? `${donation.member.firstName} ${donation.member.lastName}` : 'תורם אנונימי'}
                                            </div>
                                            <div className="text-3xl font-black text-emerald-400">
                                                ₪{donation.amount.toLocaleString()}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Yahrzeits */}
                        {yahrzeits && yahrzeits.length > 0 && (
                            <div className="mb-16">
                                <div className="flex items-center gap-4 mb-6">
                                    <Flame className="w-12 h-12 text-amber-500" />
                                    <h2 className="text-5xl font-black text-white">אזכרות השבוע</h2>
                                </div>
                                <div className="space-y-6">
                                    {yahrzeits.map((yahrzeit) => (
                                        <div key={yahrzeit.id} className="bg-zinc-900/80 p-8 rounded-[32px] border border-white/5 flex items-center justify-between shadow-xl relative overflow-hidden">
                                            <div className="absolute top-0 left-0 w-2 h-full bg-amber-500"></div>
                                            <div>
                                                <div className="text-4xl font-black text-white mb-2">{yahrzeit.deceasedName} <span className="text-2xl text-zinc-500 font-bold ml-2">({yahrzeit.relation})</span></div>
                                                <div className="text-2xl text-amber-300 font-medium">
                                                    תאריך פטירה: {format(new Date(yahrzeit.gregorianDate), 'dd/MM/yyyy')} {yahrzeit.hebrewDateStr && ` | ${yahrzeit.hebrewDateStr}`}
                                                </div>
                                            </div>
                                            <Flame className="w-16 h-16 text-amber-500/20" />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </section>
            </main>
        </div>
    );
}
