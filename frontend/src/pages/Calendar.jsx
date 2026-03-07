import { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isToday, addDays } from 'date-fns';
import { he } from 'date-fns/locale';
import { CalendarDays, Flame, Gift, Bell, BellOff, ChevronRight, ChevronLeft, AlertCircle, Star, Sunrise, BookOpen, Loader2 } from 'lucide-react';
import clsx from 'clsx';
import { ScrollReveal } from '../components/animations/ScrollReveal';
import TextScrollReveal from '../components/animations/TextScrollReveal';
import ScrollStack, { ScrollStackItem } from '../components/animations/ScrollStack';

const HEBREW_DAYS = {
    '1': 'א׳', '2': 'ב׳', '3': 'ג׳', '4': 'ד׳', '5': 'ה׳', '6': 'ו׳', '7': 'ז׳', '8': 'ח׳', '9': 'ט׳', '10': 'י׳',
    '11': 'י״א', '12': 'י״ב', '13': 'י״ג', '14': 'י״ד', '15': 'ט״ו', '16': 'ט״ז', '17': 'י״ז', '18': 'י״ח', '19': 'י״ט', '20': 'כ׳',
    '21': 'כ״א', '22': 'כ״ב', '23': 'כ״ג', '24': 'כ״ד', '25': 'כ״ה', '26': 'כ״ו', '27': 'כ״ז', '28': 'כ״ח', '29': 'כ״ט', '30': 'ל׳'
};

// Map English Hebrew month names (from HebCal API) → Hebrew display names
const HEBREW_MONTH_NAMES = {
    'Nisan': 'ניסן', 'Iyyar': 'אייר', 'Sivan': 'סיוון', 'Tamuz': 'תמוז',
    'Av': 'אב', 'Elul': 'אלול', 'Tishrei': 'תשרי', 'Cheshvan': 'חשוון',
    'Kislev': 'כסלו', 'Tevet': 'טבת', 'Sh\'vat': 'שבט', "Shvat": 'שבט',
    'Adar': 'אדר', 'Adar I': 'אדר א׳', 'Adar II': 'אדר ב׳',
};

const HEBCAL_CATEGORY_META = {
    holiday: { icon: Star, color: 'text-amber-400', bg: 'bg-amber-500/5', border: 'border-amber-500/20', label: 'חג/מועד' },
    candles: { icon: Sunrise, color: 'text-orange-400', bg: 'bg-orange-500/5', border: 'border-orange-500/20', label: 'הדלקת נרות' },
    havdalah: { icon: Sunrise, color: 'text-purple-400', bg: 'bg-purple-500/5', border: 'border-purple-500/20', label: 'הבדלה' },
    parashat: { icon: BookOpen, color: 'text-blue-400', bg: 'bg-blue-500/5', border: 'border-blue-500/20', label: 'פרשת השבוע' },
    roshchodesh: { icon: Star, color: 'text-indigo-400', bg: 'bg-indigo-500/5', border: 'border-indigo-500/20', label: 'ראש חודש' },
    fast: { icon: AlertCircle, color: 'text-rose-400', bg: 'bg-rose-500/5', border: 'border-rose-500/20', label: 'תענית/צום' },
    omer: { icon: Flame, color: 'text-yellow-400', bg: 'bg-yellow-500/5', border: 'border-yellow-500/20', label: 'ספירת העומר' },
};

export default function Calendar() {
    const [members, setMembers] = useState([]);
    const [yahrzeits, setYahrzeits] = useState([]);
    const [hebcalEvents, setHebcalEvents] = useState([]);
    const [aliyot, setAliiyot] = useState([]);
    const [loading, setLoading] = useState(true);
    const [hebcalLoading, setHebcalLoading] = useState(false);
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(null);
    const [notificationsEnabled, setNotificationsEnabled] = useState(() => localStorage.getItem('calendarNotifications') !== 'false');
    const [hebrewMonthLabel, setHebrewMonthLabel] = useState('');
    const [hebDateMap, setHebDateMap] = useState({}); // maps 'yyyy-MM-dd' -> { hebrewDate: 'X Month Year', monthName: 'Month', dayNum: X }

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [membersRes, yahrzeitsRes, aliyotRes] = await Promise.all([
                    axios.get('/members'),
                    axios.get('/yahrzeits'),
                    axios.get('/aliyot')
                ]);
                setMembers(membersRes.data || []);
                setYahrzeits(yahrzeitsRes.data || []);
                setAliiyot(aliyotRes.data || []);
            } catch (error) {
                console.error('Error fetching calendar data', error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    useEffect(() => {
        const fetchHebcal = async () => {
            setHebcalLoading(true);
            try {
                const year = currentDate.getFullYear();
                const month = currentDate.getMonth() + 1;
                const url = `https://www.hebcal.com/hebcal?v=1&cfg=json&year=${year}&month=${month}&maj=on&min=on&mod=on&ss=on&mf=on&s=on&nx=on&d=on&leyning=off&geo=city&city=IL-Jerusalem`;
                const res = await fetch(url);
                const data = await res.json();
                const items = data.items || [];
                setHebcalEvents(items);

                // Build Hebrew date map from hebcal items that have hdate
                const dateMap = {};
                const monthNames = new Set();
                items.forEach(ev => {
                    if (!ev.hdate) return;
                    const dateKey = ev.date.substring(0, 10);
                    const parts = ev.hdate.split(' '); // e.g. "15 Tevet 5786"
                    if (parts.length >= 2) {
                        const dayNum = parts[0];
                        const monthName = parts.length === 3 ? parts[1] : parts.slice(1, -1).join(' ');
                        if (!dateMap[dateKey]) {
                            dateMap[dateKey] = { hebrewDate: ev.hdate, monthName, dayNum: parseInt(dayNum) };
                        }
                        monthNames.add(monthName);
                    }
                });
                setHebDateMap(dateMap);

                // Build Hebrew month label (may span two months)
                const monthArr = Array.from(monthNames).map(m => HEBREW_MONTH_NAMES[m] || m);
                setHebrewMonthLabel(monthArr.join(' / '));
            } catch (error) {
                console.error('Error fetching Hebrew calendar', error);
                setHebcalEvents([]);
            } finally {
                setHebcalLoading(false);
            }
        };
        fetchHebcal();
    }, [currentDate.getFullYear(), currentDate.getMonth()]);

    const toggleNotifications = () => {
        const next = !notificationsEnabled;
        setNotificationsEnabled(next);
        localStorage.setItem('calendarNotifications', String(next));
    };

    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(currentDate);
    const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });
    const startDay = monthStart.getDay();
    const paddedDays = Array(startDay).fill(null).concat(daysInMonth);

    const eventMap = useMemo(() => {
        const map = {};
        const addEvent = (dateKey, event) => {
            if (!map[dateKey]) map[dateKey] = [];
            map[dateKey].push(event);
        };

        members.forEach(m => {
            if (!m.birthday) return;
            const bday = new Date(m.birthday);
            const bdayMonth = bday.getMonth();
            const bdayDay = bday.getDate();
            if (bdayMonth === currentDate.getMonth()) {
                const displayYear = currentDate.getFullYear();
                const age = displayYear - bday.getFullYear();
                const dateKey = `${displayYear}-${String(bdayMonth + 1).padStart(2, '0')}-${String(bdayDay).padStart(2, '0')}`;
                addEvent(dateKey, {
                    type: 'birthday',
                    title: `🎂 יום הולדת ${age} ל${m.firstName} ${m.lastName || ''}`.trim(),
                    name: `${m.firstName} ${m.lastName || ''}`.trim(),
                    phone: m.phone,
                    icon: Gift,
                });
            }
        });

        // Place yahrzeits on their Hebrew date equivalent in the current Gregorian month.
        // We match the Hebrew day+month from the yahrzeit's hebrewDateStr against the
        // hebDateMap which maps this month's Gregorian dates to their Hebrew equivalents.
        yahrzeits.forEach(y => {
            if (!y.hebrewDateStr) {
                // Fallback: if no Hebrew date string, use the stored Gregorian date
                const d = new Date(y.gregorianDate);
                const yMonth = d.getMonth();
                const yDay = d.getDate();
                if (yMonth === currentDate.getMonth()) {
                    const displayYear = currentDate.getFullYear();
                    const dateKey = `${displayYear}-${String(yMonth + 1).padStart(2, '0')}-${String(yDay).padStart(2, '0')}`;
                    const memberName = y.member ? `${y.member.firstName} ${y.member.lastName || ''}`.trim() : '';
                    addEvent(dateKey, {
                        type: 'yahrzeit',
                        title: `🕯️ אזכרה ל${y.deceasedName} (${y.relation})`,
                        subtitle: memberName ? `מתפלל: ${memberName}` : '',
                        hebrewDate: y.hebrewDateStr || '',
                        icon: Flame,
                    });
                }
                return;
            }

            // Parse the stored Hebrew date (e.g., "15 Tevet" or "ט״ו טבת")
            // and find which Gregorian date in this month matches
            const yahrzeitHebrew = y.hebrewDateStr.trim();
            for (const [dateKey, hebInfo] of Object.entries(hebDateMap)) {
                // Match by checking if the hebcal hdate contains the yahrzeit's Hebrew date info
                // Compare day number and month name
                const hebDateFull = hebInfo.hebrewDate; // e.g. "15 Tevet 5786"
                const yahrzeitParts = yahrzeitHebrew.split(' ');
                if (yahrzeitParts.length >= 2) {
                    const yDay = yahrzeitParts[0];
                    const yMonth = yahrzeitParts.slice(1).join(' ').replace(/\s*\d{4,}$/, ''); // remove year if present
                    const hebParts = hebDateFull.split(' ');
                    const hDay = hebParts[0];
                    const hMonth = hebParts.length >= 2 ? hebParts.slice(1, -1).join(' ') || hebParts[1] : '';
                    if (yDay === hDay && yMonth.toLowerCase() === hMonth.toLowerCase()) {
                        const memberName = y.member ? `${y.member.firstName} ${y.member.lastName || ''}`.trim() : '';
                        addEvent(dateKey, {
                            type: 'yahrzeit',
                            title: `🕯️ אזכרה ל${y.deceasedName} (${y.relation})`,
                            subtitle: memberName ? `מתפלל: ${memberName}` : '',
                            hebrewDate: yahrzeitHebrew,
                            icon: Flame,
                        });
                        break;
                    }
                }
            }
        });

        hebcalEvents.forEach(ev => {
            const dateKey = ev.date.substring(0, 10);
            const cat = ev.category;
            if (cat === 'hebrew' || cat === 'hebdate') return;
            const meta = HEBCAL_CATEGORY_META[cat] || HEBCAL_CATEGORY_META.holiday;
            addEvent(dateKey, {
                type: 'hebcal',
                category: cat,
                title: ev.hebrew || ev.title,
                subtitle: ev.memo || '',
                time: ev.date.includes('T') ? ev.date.substring(11, 16) : null,
                link: ev.link,
                icon: meta.icon,
            });
        });

        aliyot.forEach(a => {
            const d = new Date(a.date);
            const aMonth = d.getMonth();
            const aDay = d.getDate();
            if (aMonth === currentDate.getMonth()) {
                const displayYear = currentDate.getFullYear();
                const dateKey = `${displayYear}-${String(aMonth + 1).padStart(2, '0')}-${String(aDay).padStart(2, '0')}`;
                const memberName = a.member ? `${a.member.firstName} ${a.member.lastName || ''}`.trim() : '';
                addEvent(dateKey, {
                    type: 'event',
                    title: `📖 עליה לתורה: ${a.aliyahType}`,
                    subtitle: `${a.parsha} - מתפלל: ${memberName}`,
                    icon: BookOpen,
                });
            }
        });

        return map;
    }, [members, yahrzeits, aliyot, hebcalEvents, currentDate, hebDateMap]);

    const getEventsForDay = (day) => {
        if (!day) return [];
        return eventMap[format(day, 'yyyy-MM-dd')] || [];
    };

    const upcomingEvents = useMemo(() => {
        const events = [];
        const today = new Date();
        for (let i = 0; i <= 30; i++) {
            const day = addDays(today, i);
            const dateKey = format(day, 'yyyy-MM-dd');
            if (eventMap[dateKey]) {
                eventMap[dateKey].forEach(ev => events.push({ ...ev, date: day, daysUntil: i }));
            }
        }
        return events;
    }, [eventMap]);

    const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    const goToday = () => { setCurrentDate(new Date()); setSelectedDate(new Date()); };
    const dayNames = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'];

    if (loading) return <div className="py-24 text-center text-zinc-500">טוען לוח שנה...</div>;

    const selectedEvents = selectedDate ? getEventsForDay(selectedDate) : [];

    const getEventColor = (ev) => {
        if (ev.type === 'birthday') return { dot: 'bg-emerald-400', text: 'text-emerald-400', bg: 'bg-emerald-500/5', border: 'border-emerald-500/20' };
        if (ev.type === 'yahrzeit') return { dot: 'bg-white', text: 'text-white', bg: 'bg-white/5', border: 'border-white/20' };
        if (ev.type === 'event') return { dot: 'bg-indigo-400', text: 'text-indigo-400', bg: 'bg-indigo-500/5', border: 'border-indigo-500/20' };
        const meta = HEBCAL_CATEGORY_META[ev.category] || HEBCAL_CATEGORY_META.holiday;
        return { dot: meta.color.replace('text-', 'bg-'), text: meta.color, bg: meta.bg, border: meta.border };
    };

    return (
        <div className="py-6 md:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-screen">
            <ScrollReveal>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 pb-6 border-b border-zinc-800">
                    <div>
                        <div className="flex items-center gap-4 mb-2">
                            <div className="p-3 bg-violet-500/10 rounded-xl ring-1 ring-violet-500/20">
                                <CalendarDays className="w-8 h-8 text-violet-400" />
                            </div>
                            <TextScrollReveal textClassName="text-2xl sm:text-4xl font-black text-zinc-100 tracking-tight" blurStrength={2}>
                                לוח שנה קהילתי
                            </TextScrollReveal>
                        </div>
                        <p className="mt-2 text-sm sm:text-lg text-zinc-400">ימי הולדת, אזכרות, חגים ומועדים – כדי לתת תחושה של משפחה</p>
                    </div>
                    <div className="mt-4 sm:mt-0 flex items-center gap-3">
                        {hebcalLoading && <Loader2 className="w-4 h-4 text-indigo-400 animate-spin" />}
                        <button onClick={toggleNotifications} className={clsx(
                            "inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold border transition-all",
                            notificationsEnabled ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/20 hover:bg-emerald-500/20" : "text-zinc-400 bg-zinc-800 border-white/10 hover:bg-zinc-700"
                        )}>
                            {notificationsEnabled ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
                            {notificationsEnabled ? 'התראות פעילות' : 'התראות כבויות'}
                        </button>
                    </div>
                </div>
            </ScrollReveal>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                    <div className="bg-zinc-900/60 border border-white/5 rounded-2xl sm:rounded-3xl p-3 sm:p-6">
                        <div className="flex items-center justify-between mb-6">
                            <button onClick={nextMonth} className="p-2 rounded-xl hover:bg-zinc-800 text-zinc-400 transition-colors"><ChevronRight className="w-5 h-5" /></button>
                            <div className="flex items-center gap-3">
                                <h2 className="text-xl font-black text-white">
                                    {hebrewMonthLabel && <span className="text-indigo-400">{hebrewMonthLabel}</span>}
                                    {hebrewMonthLabel && <span className="text-zinc-600 mx-1">/</span>}
                                    <span>{format(currentDate, 'MMMM yyyy', { locale: he })}</span>
                                </h2>
                                <button onClick={goToday} className="text-xs font-bold text-indigo-400 bg-indigo-500/10 px-3 py-1 rounded-lg hover:bg-indigo-500/20 transition-colors">היום</button>
                            </div>
                            <button onClick={prevMonth} className="p-2 rounded-xl hover:bg-zinc-800 text-zinc-400 transition-colors"><ChevronLeft className="w-5 h-5" /></button>
                        </div>

                        <div className="grid grid-cols-7 gap-1 mb-2">
                            {dayNames.map(d => (<div key={d} className="text-center text-xs font-bold text-zinc-500 py-2">{d}</div>))}
                        </div>

                        <div className="grid grid-cols-7 gap-1">
                            {paddedDays.map((day, i) => {
                                if (!day) return <div key={`pad-${i}`} className="h-16 sm:h-24"></div>;
                                const dayEvents = getEventsForDay(day);
                                const hasBirthday = dayEvents.some(e => e.type === 'birthday');
                                const hasYahrzeit = dayEvents.some(e => e.type === 'yahrzeit');
                                const hasHoliday = dayEvents.some(e => e.type === 'hebcal' && e.category === 'holiday');
                                const hasCandles = dayEvents.some(e => e.type === 'hebcal' && (e.category === 'candles' || e.category === 'havdalah'));
                                const hasParasha = dayEvents.some(e => e.type === 'hebcal' && e.category === 'parashat');
                                const isSelectedDay = selectedDate && isSameDay(day, selectedDate);
                                const today = isToday(day);
                                const hebcalItem = hebcalEvents.find(ev => ev.date.startsWith(format(day, 'yyyy-MM-dd')) && ev.hdate);
                                const hebrewDayNum = hebcalItem?.hdate?.split(' ')[0];
                                const hebrewDate = hebrewDayNum ? HEBREW_DAYS[hebrewDayNum] || hebrewDayNum : null;

                                return (
                                    <button key={day.toISOString()} onClick={() => setSelectedDate(isSelectedDay ? null : day)}
                                        className={clsx(
                                            "h-16 sm:h-24 rounded-lg sm:rounded-xl border transition-all flex flex-col items-center justify-start p-1 sm:p-1.5 gap-0.5 relative",
                                            isSelectedDay ? "border-indigo-500 bg-indigo-500/10 shadow-lg shadow-indigo-500/10" :
                                                today ? "border-violet-500/50 bg-violet-500/5" :
                                                    hasHoliday ? "border-amber-500/20 bg-amber-500/5" :
                                                        dayEvents.length > 0 ? "border-white/10 bg-zinc-800/50 hover:bg-zinc-800" :
                                                            "border-white/5 bg-zinc-900/40 hover:bg-zinc-800/50 hover:border-white/10"
                                        )}>
                                        <div className="flex items-center gap-1 w-full justify-between px-1">
                                            <span className={clsx("text-sm font-bold", today ? "text-violet-400" : isSelectedDay ? "text-indigo-400" : "text-zinc-300")}>{format(day, 'd')}</span>
                                            {hebrewDate && <span className="text-[9px] text-zinc-600 font-medium">{hebrewDate}</span>}
                                        </div>
                                        <div className="flex flex-wrap gap-0.5 justify-center mt-auto">
                                            {hasBirthday && <div className="w-2 h-2 rounded-full bg-emerald-400"></div>}
                                            {hasYahrzeit && <div className="w-2 h-2 rounded-full bg-white"></div>}
                                            {dayEvents.some(e => e.type === 'event') && <div className="w-2 h-2 rounded-full bg-indigo-400"></div>}
                                            {hasHoliday && <div className="w-2 h-2 rounded-full bg-yellow-400"></div>}
                                            {hasCandles && <div className="w-2 h-2 rounded-full bg-orange-400"></div>}
                                            {hasParasha && <div className="w-2 h-2 rounded-full bg-blue-400"></div>}
                                        </div>
                                    </button>
                                );
                            })}
                        </div>

                        <div className="flex flex-wrap gap-2 sm:gap-4 mt-4 sm:mt-6 pt-3 sm:pt-4 border-t border-white/5 justify-center text-[10px] sm:text-xs text-zinc-400">
                            <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-emerald-400"></div> יום הולדת</div>
                            <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-white"></div> אזכרה</div>
                            <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-indigo-400"></div> אירוע/עליה</div>
                            <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-yellow-400"></div> חג/מועד</div>
                            <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-orange-400"></div> נרות/הבדלה</div>
                            <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-blue-400"></div> פרשת השבוע</div>
                        </div>
                    </div>

                    {selectedDate && (
                        <div className="mt-6 bg-zinc-900/60 border border-white/5 rounded-3xl p-6 animate-in fade-in duration-300">
                            <h3 className="text-lg font-black text-white mb-2">{format(selectedDate, 'EEEE, d בMMMM yyyy', { locale: he })}</h3>
                            {(() => {
                                const hItem = hebcalEvents.find(ev => ev.date.startsWith(format(selectedDate, 'yyyy-MM-dd')) && ev.hdate);
                                return hItem ? <p className="text-sm text-zinc-500 mb-4">{hItem.hdate}</p> : null;
                            })()}
                            {selectedEvents.length === 0 ? (
                                <p className="text-zinc-500 text-sm py-4">אין אירועים ביום זה.</p>
                            ) : (
                                <div className="space-y-3">
                                    {selectedEvents.map((ev, i) => {
                                        const colors = getEventColor(ev);
                                        const Icon = ev.icon;
                                        return (
                                            <div key={i} className={clsx("flex items-start gap-4 p-4 rounded-2xl border", colors.bg, colors.border)}>
                                                <Icon className={clsx("w-5 h-5 mt-0.5 flex-shrink-0", colors.text)} />
                                                <div className="flex-1 min-w-0">
                                                    <div className="font-bold text-white text-sm">{ev.title}</div>
                                                    {ev.time && <div className="text-xs text-zinc-400 mt-1">שעה: {ev.time}</div>}
                                                    {ev.subtitle && <div className="text-xs text-zinc-500 mt-1">{ev.subtitle}</div>}
                                                    {ev.hebrewDate && <div className="text-xs text-zinc-500 mt-1">תאריך עברי: {ev.hebrewDate}</div>}
                                                    {ev.phone && <div className="text-xs text-zinc-500 mt-1">טלפון: <span dir="ltr">{ev.phone}</span></div>}
                                                    {ev.link && <a href={ev.link} target="_blank" rel="noopener noreferrer" className="text-xs text-indigo-400 hover:text-indigo-300 mt-1 inline-block">מידע נוסף ←</a>}
                                                </div>
                                                <span className={clsx("text-[10px] font-bold rounded-full px-2 py-0.5 whitespace-nowrap ring-1 ring-inset", colors.text, colors.bg, colors.border)}>
                                                    {ev.type === 'birthday' ? 'הולדת' : ev.type === 'yahrzeit' ? 'אזכרה' : ev.type === 'event' ? 'אירוע' : HEBCAL_CATEGORY_META[ev.category]?.label || 'חג'}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Upcoming Events Sidebar */}
                <div className="lg:col-span-1">
                    <div className="bg-zinc-900/60 border border-white/5 rounded-3xl p-6 sticky top-24">
                        <h3 className="text-lg font-black text-white mb-1 flex items-center gap-2">
                            <AlertCircle className="w-5 h-5 text-violet-400" /> קרוב ובא
                        </h3>
                        <p className="text-xs text-zinc-500 mb-6">אירועים ב-30 הימים הקרובים</p>

                        {upcomingEvents.length === 0 ? (
                            <p className="text-sm text-zinc-500 text-center py-8">אין אירועים קרובים 🎉</p>
                        ) : (
                            <div className="h-[65vh] rounded-2xl w-full">
                                <ScrollStack
                                    itemDistance={16}
                                    itemStackDistance={8}
                                    stackPosition="5%"
                                    scaleEndPosition="5%"
                                    blurAmount={1}
                                    baseScale={0.95}
                                    useWindowScroll={false}
                                    className="h-full pr-1"
                                >
                                    {upcomingEvents.map((ev, i) => {
                                        const colors = getEventColor(ev);
                                        const Icon = ev.icon;
                                        return (
                                            <ScrollStackItem key={i}>
                                                <div
                                                    className={clsx(
                                                        "p-4 rounded-2xl border transition-all duration-300 hover:scale-[1.02] hover:shadow-lg bg-zinc-950 relative overflow-hidden",
                                                        colors.border
                                                    )}
                                                    style={{
                                                        animation: `slideUp 0.4s ease-out ${i * 0.05}s both`,
                                                    }}
                                                >
                                                    <div className={clsx("absolute inset-0 z-0 opacity-80", colors.bg)}></div>
                                                    <div className="relative z-10 w-full">
                                                        <div className="flex items-center justify-between mb-2">
                                                            <div className="flex items-center gap-1.5">
                                                                <Icon className={clsx("w-4 h-4", colors.text)} />
                                                                <span className={clsx("text-xs font-bold",
                                                                    ev.daysUntil === 0 ? "text-violet-400" : ev.daysUntil <= 3 ? "text-rose-400" : "text-zinc-400"
                                                                )}>
                                                                    {ev.daysUntil === 0 ? 'היום!' : ev.daysUntil === 1 ? 'מחר' : `בעוד ${ev.daysUntil} ימים`}
                                                                </span>
                                                            </div>
                                                            <span className="text-[10px] text-zinc-500 font-medium">{format(ev.date, 'd/M')}</span>
                                                        </div>
                                                        <div className="font-bold text-white text-sm leading-relaxed">{ev.title}</div>
                                                        {ev.time && <div className="text-xs text-zinc-500 mt-1">שעה: {ev.time}</div>}
                                                        {ev.subtitle && <div className="text-xs text-zinc-400 mt-1 line-clamp-2">{ev.subtitle}</div>}
                                                    </div>
                                                </div>
                                            </ScrollStackItem>
                                        );
                                    })}
                                </ScrollStack>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <style>{`
                @keyframes slideUp {
                    from { opacity: 0; transform: translateY(20px) scale(0.95); }
                    to { opacity: 1; transform: translateY(0) scale(1); }
                }
            `}</style>
        </div>
    );
}
