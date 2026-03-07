import { useState, useEffect } from 'react';
import axios from 'axios';
import { Mail, Phone, Plus, UserPlus, Flame, BookOpen, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import ScrollStack, { ScrollStackItem } from '../components/animations/ScrollStack';
import { triggerDataRefresh } from '../hooks/useDataRefresh';
import TextScrollReveal from '../components/animations/TextScrollReveal';

export default function Members() {
    const [members, setMembers] = useState([]);
    const [loading, setLoading] = useState(true);

    // Add Member State
    const [isAdding, setIsAdding] = useState(false);
    const [newMember, setNewMember] = useState({
        firstName: '',
        lastName: '',
        phone: '',
        email: '',
        jewishName: '',
        birthday: '',
    });

    // Smart Features State
    const [selectedMember, setSelectedMember] = useState(null);
    const [isYahrzeitModalOpen, setIsYahrzeitModalOpen] = useState(false);
    const [isAliyahModalOpen, setIsAliyahModalOpen] = useState(false);

    // Yahrzeit State
    const [yahrzeits, setYahrzeits] = useState([]);
    const [newYahrzeit, setNewYahrzeit] = useState({ deceasedName: '', relation: '', gregorianDate: '', hebrewDateStr: '' });

    // Aliyot State
    const [aliyot, setAliiyot] = useState([]);
    const [newAliyah, setNewAliyah] = useState({ parsha: '', aliyahType: '', date: format(new Date(), 'yyyy-MM-dd') });

    const fetchMembers = async () => {
        try {
            const res = await axios.get('/members');
            setMembers(res.data);
        } catch (error) {
            console.error('Error fetching members', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchYahrzeits = async () => {
        try {
            const res = await axios.get('/yahrzeits');
            setYahrzeits(res.data);
        } catch (error) {
            console.error('Error fetching yahrzeits', error);
        }
    };

    const fetchAliyot = async () => {
        try {
            const res = await axios.get('/aliyot');
            setAliiyot(res.data);
        } catch (error) {
            console.error('Error fetching aliyot', error);
        }
    };

    useEffect(() => {
        fetchMembers();
        fetchYahrzeits();
        fetchAliyot();
    }, []);

    const handleAddMember = async (e) => {
        e.preventDefault();
        try {
            // Ensure birthday is sent as ISO string or null
            const payload = { ...newMember };
            if (payload.birthday) {
                payload.birthday = new Date(payload.birthday).toISOString();
            } else {
                delete payload.birthday;
            }
            await axios.post('/members', payload);
            setIsAdding(false);
            setNewMember({ firstName: '', lastName: '', phone: '', email: '', jewishName: '', birthday: '' });
            fetchMembers();
            triggerDataRefresh('members');
        } catch (error) {
            console.error("Error creating member", error.response?.data || error);
            alert("שגיאה ביצירת מתפלל: " + (error.response?.data?.message || "אנא נסה שוב."));
        }
    };

    const openYahrzeitModal = (member) => {
        setSelectedMember(member);
        setIsYahrzeitModalOpen(true);
    };

    const handleAddYahrzeit = async (e) => {
        e.preventDefault();
        try {
            await axios.post('/yahrzeits', { ...newYahrzeit, memberId: selectedMember.id });
            setNewYahrzeit({ deceasedName: '', relation: '', gregorianDate: '', hebrewDateStr: '' });
            fetchYahrzeits();
            triggerDataRefresh('members');
        } catch (error) {
            console.error("Error adding yahrzeit", error);
        }
    };

    const handleDeleteYahrzeit = async (id) => {
        try {
            await axios.delete(`/yahrzeits/${id}`);
            fetchYahrzeits();
            triggerDataRefresh('members');
        } catch (error) {
            console.error("Error deleting yahrzeit", error);
        }
    };

    const openAliyahModal = (member) => {
        setSelectedMember(member);
        setIsAliyahModalOpen(true);
    };

    const handleAddAliyah = async (e) => {
        e.preventDefault();
        try {
            await axios.post('/aliyot', { ...newAliyah, memberId: selectedMember.id });
            setNewAliyah({ parsha: '', aliyahType: '', date: format(new Date(), 'yyyy-MM-dd') });
            fetchAliyot();
            triggerDataRefresh('members');
        } catch (error) {
            console.error("Error adding aliyah", error);
        }
    };

    const handleDeleteAliyah = async (id) => {
        try {
            await axios.delete(`/aliyot/${id}`);
            fetchAliyot();
            triggerDataRefresh('members');
        } catch (error) {
            console.error("Error deleting aliyah", error);
        }
    };

    if (loading) return <div className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-zinc-500">טוען נתונים...</div>;

    return (
        <div className="py-6 md:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-screen">
            <ScrollReveal>
                <div className="sm:flex sm:items-center mb-12">
                    <div className="sm:flex-auto">
                        <div className="flex items-center gap-4 mb-2">
                            <div className="p-3 bg-indigo-500/10 rounded-xl ring-1 ring-indigo-500/20">
                                <UserPlus className="w-8 h-8 text-indigo-400" />
                            </div>
                            <TextScrollReveal textClassName="text-2xl sm:text-4xl font-black text-zinc-100 tracking-tight" blurStrength={2}>
                                ניהול מתפללים
                            </TextScrollReveal>
                        </div>
                        <p className="mt-2 text-lg text-zinc-400">
                            רשימת כל חברי הקהילה והגדרת פרופילים לשימוש בטפסי הגביה.
                        </p>
                    </div>
                    <div className="mt-6 sm:ml-16 sm:mt-0 sm:flex-none">
                        <button
                            onClick={() => setIsAdding(!isAdding)}
                            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-center text-sm font-bold text-white shadow-lg hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 transition-all active:scale-95 border border-indigo-500/50"
                        >
                            {isAdding ? 'ביטול הוספה' : (
                                <>
                                    <Plus className="h-5 w-5" /> מתפלל חדש
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </ScrollReveal>

            {isAdding && (
                <div className="mt-6 bg-zinc-900/50 backdrop-blur-sm shadow-2xl ring-1 ring-white/10 rounded-3xl p-8 mb-12">
                    <form onSubmit={handleAddMember} className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-6">
                        <div className="sm:col-span-3">
                            <label className="block text-sm font-bold leading-6 text-zinc-300">שם פרטי *</label>
                            <div className="mt-2 text-right">
                                <input
                                    type="text"
                                    required
                                    value={newMember.firstName}
                                    onChange={e => setNewMember({ ...newMember, firstName: e.target.value })}
                                    className="block w-full rounded-xl border-0 py-2.5 px-4 text-white ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-inset focus:ring-indigo-500 bg-zinc-950 sm:text-base transition-shadow hover:ring-white/20"
                                />
                            </div>
                        </div>

                        <div className="sm:col-span-3">
                            <label className="block text-sm font-bold leading-6 text-zinc-300">שם משפחה</label>
                            <div className="mt-2 text-right">
                                <input
                                    type="text"
                                    value={newMember.lastName}
                                    onChange={e => setNewMember({ ...newMember, lastName: e.target.value })}
                                    className="block w-full rounded-xl border-0 py-2.5 px-4 text-white ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-inset focus:ring-indigo-500 bg-zinc-950 sm:text-base transition-shadow hover:ring-white/20"
                                />
                            </div>
                        </div>

                        <div className="sm:col-span-2">
                            <label className="block text-sm font-bold leading-6 text-zinc-300">טלפון</label>
                            <div className="mt-2 text-right relative">
                                <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none">
                                    <Phone className="h-5 w-5 text-zinc-500" />
                                </div>
                                <input
                                    type="tel"
                                    value={newMember.phone}
                                    onChange={e => setNewMember({ ...newMember, phone: e.target.value })}
                                    className="block w-full rounded-xl border-0 py-2.5 pr-11 text-white ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-inset focus:ring-indigo-500 bg-zinc-950 sm:text-base transition-shadow hover:ring-white/20"
                                    dir="ltr"
                                />
                            </div>
                        </div>

                        <div className="sm:col-span-2">
                            <label className="block text-sm font-bold leading-6 text-zinc-300">שם עברי (למי שברך)</label>
                            <div className="mt-2 text-right">
                                <input
                                    type="text"
                                    value={newMember.jewishName}
                                    onChange={e => setNewMember({ ...newMember, jewishName: e.target.value })}
                                    placeholder='למשל "ראובן בן יעקב"'
                                    className="block w-full rounded-xl border-0 py-2.5 px-4 text-white ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-inset focus:ring-indigo-500 bg-zinc-950 sm:text-base transition-shadow hover:ring-white/20 placeholder:text-zinc-600"
                                />
                            </div>
                        </div>

                        <div className="sm:col-span-2">
                            <label className="block text-sm font-bold leading-6 text-zinc-300">תאריך לידה</label>
                            <div className="mt-2 text-right">
                                <input
                                    type="date"
                                    value={newMember.birthday}
                                    onChange={e => setNewMember({ ...newMember, birthday: e.target.value })}
                                    className="block w-full rounded-xl border-0 py-2.5 px-4 text-white ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-inset focus:ring-indigo-500 bg-zinc-950 sm:text-base transition-shadow hover:ring-white/20"
                                    dir="ltr"
                                />
                            </div>
                        </div>

                        <div className="sm:col-span-2 flex items-end">
                            <button
                                type="submit"
                                className="w-full rounded-xl bg-indigo-600 px-4 py-3 text-base font-bold text-white shadow-lg hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 transition-all active:scale-95 border border-indigo-500/50"
                            >
                                שמור מתפלל
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <ul role="list" className="mt-6 sm:mt-8 grid grid-cols-1 gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {(!members || members.length === 0) ? (
                    <div className="col-span-full text-center py-12 text-zinc-500 font-medium">
                        לא נמצאו מתפללים במערכת.
                    </div>
                ) : (
                    members.map((person, index) => (
                        <ScrollReveal key={person.id} options={{ transitionDelay: `${index * 50}ms`, threshold: 0.1 }} className="col-span-1 h-full">
                            <li className="relative rounded-3xl bg-zinc-900/50 backdrop-blur-sm shadow-xl border border-white/5 min-h-[160px] flex flex-col justify-between hover:border-indigo-500/30 hover:shadow-indigo-500/10 transition-all duration-300 h-full overflow-hidden group">
                                <div className="flex w-full items-center justify-between space-x-6 p-6 space-x-reverse border-b border-white/5">
                                    <div className="flex-1 truncate">
                                        <div className="flex items-center space-x-3 space-x-reverse">
                                            <h3 className="truncate text-xl font-black text-white">{person.firstName} {person.lastName || ''}</h3>
                                            <span className="inline-flex flex-shrink-0 items-center rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs font-bold text-emerald-400 ring-1 ring-inset ring-emerald-500/20">
                                                פעיל
                                            </span>
                                        </div>
                                        <p className="mt-2 truncate text-base text-zinc-400 font-medium">
                                            {person.jewishName || 'לא הוגדר שם עלייה לתורה'}
                                        </p>
                                    </div>
                                    <div className="h-14 w-14 flex-shrink-0 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 font-black text-2xl ring-1 ring-indigo-500/20 group-hover:scale-110 transition-transform duration-300">
                                        {person.firstName[0]}
                                    </div>
                                </div>
                                <div className="px-6 py-4 flex flex-col gap-2 text-sm text-zinc-500 font-mono bg-zinc-950/30">
                                    {person.phone && <span className="flex items-center gap-3"><Phone className="w-4 h-4 text-zinc-600" /> {person.phone}</span>}
                                    {person.email && <span className="flex items-center gap-3"><Mail className="w-4 h-4 text-zinc-600" /> {person.email}</span>}
                                </div>

                                {/* Smart Features Actions */}
                                <div className="px-6 py-4 flex items-center gap-3 border-t border-white/5 bg-zinc-950/50">
                                    <button
                                        onClick={() => openYahrzeitModal(person)}
                                        className="flex-1 flex items-center justify-center gap-2 text-xs font-bold text-zinc-300 bg-zinc-800 hover:bg-zinc-700 py-2 rounded-lg border border-white/10 transition-colors"
                                    >
                                        <Flame className="w-4 h-4 text-emerald-500" /> אזכרות
                                    </button>
                                    <button
                                        onClick={() => openAliyahModal(person)}
                                        className="flex-1 flex items-center justify-center gap-2 text-xs font-bold text-zinc-300 bg-zinc-800 hover:bg-zinc-700 py-2 rounded-lg border border-white/10 transition-colors"
                                    >
                                        <BookOpen className="w-4 h-4 text-indigo-400" /> עליות לתורה
                                    </button>
                                </div>
                            </li>
                        </ScrollReveal>
                    ))
                )}
            </ul>

            {/* Yahrzeit Modal */}
            {isYahrzeitModalOpen && selectedMember && (
                <div className="fixed inset-0 z-50 w-screen overflow-y-auto backdrop-blur-md">
                    <div className="fixed inset-0 bg-black/60 transition-opacity" onClick={() => setIsYahrzeitModalOpen(false)}></div>
                    <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
                        <div className="relative transform overflow-hidden rounded-3xl bg-zinc-900 border border-white/10 text-right shadow-2xl shadow-black/50 transition-all sm:my-8 sm:w-full sm:max-w-xl">
                            <div className="bg-zinc-900 px-6 pb-6 pt-8">
                                <h3 className="text-2xl font-black leading-6 text-white mb-2 flex items-center gap-3">
                                    <Flame className="w-6 h-6 text-emerald-500" /> ניהול אזכרות
                                </h3>
                                <p className="text-zinc-400 mb-6 font-medium">עבור {selectedMember.firstName} {selectedMember.lastName}</p>

                                <form onSubmit={handleAddYahrzeit} className="bg-zinc-950/50 p-4 rounded-2xl border border-white/5 mb-6">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                                        <div>
                                            <label className="block text-xs font-bold text-zinc-500 mb-1">שם הנפטר/ת</label>
                                            <input type="text" required value={newYahrzeit.deceasedName} onChange={e => setNewYahrzeit({ ...newYahrzeit, deceasedName: e.target.value })} className="block w-full rounded-xl border-0 py-2 px-3 text-white ring-1 ring-inset ring-white/10 bg-zinc-900 focus:ring-2 focus:ring-indigo-500 text-sm" />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-zinc-500 mb-1">קרבה (אב/אם/אח...)</label>
                                            <input type="text" required value={newYahrzeit.relation} onChange={e => setNewYahrzeit({ ...newYahrzeit, relation: e.target.value })} className="block w-full rounded-xl border-0 py-2 px-3 text-white ring-1 ring-inset ring-white/10 bg-zinc-900 focus:ring-2 focus:ring-indigo-500 text-sm" />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-zinc-500 mb-1">תאריך לועזי</label>
                                            <input type="date" required value={newYahrzeit.gregorianDate} onChange={e => setNewYahrzeit({ ...newYahrzeit, gregorianDate: e.target.value })} className="block w-full rounded-xl border-0 py-2 px-3 text-white ring-1 ring-inset ring-white/10 bg-zinc-900 focus:ring-2 focus:ring-indigo-500 text-sm" dir="ltr" />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-zinc-500 mb-1">ציון תאריך עברי (אופציונלי)</label>
                                            <input type="text" placeholder="למשל י״ב חשוון" value={newYahrzeit.hebrewDateStr} onChange={e => setNewYahrzeit({ ...newYahrzeit, hebrewDateStr: e.target.value })} className="block w-full rounded-xl border-0 py-2 px-3 text-white ring-1 ring-inset ring-white/10 bg-zinc-900 focus:ring-2 focus:ring-indigo-500 text-sm" />
                                        </div>
                                    </div>
                                    <button type="submit" className="w-full rounded-xl bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 px-4 py-2 text-sm font-bold shadow-sm hover:bg-emerald-600/30 hover:text-white transition-all">הוסף אזכרה</button>
                                </form>

                                <div className="space-y-3 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                                    {(yahrzeits || []).filter(y => y.memberId === selectedMember.id).map(y => (
                                        <div key={y.id} className="flex items-center justify-between p-3 rounded-xl bg-zinc-800/50 border border-white/5">
                                            <div>
                                                <div className="font-bold text-white text-sm">{y.deceasedName} <span className="text-zinc-500 text-xs">({y.relation})</span></div>
                                                <div className="text-xs text-zinc-400 mt-1">{format(new Date(y.gregorianDate), 'dd/MM/yyyy')} {y.hebrewDateStr && `| ${y.hebrewDateStr}`}</div>
                                            </div>
                                            <button onClick={() => handleDeleteYahrzeit(y.id)} className="p-2 text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"><Trash2 className="w-4 h-4" /></button>
                                        </div>
                                    ))}
                                    {(yahrzeits || []).filter(y => y.memberId === selectedMember.id).length === 0 && (
                                        <div className="text-sm text-zinc-500 text-center py-4">אין אזכרות שנוספו למתפלל זה.</div>
                                    )}
                                </div>
                            </div>
                            <div className="bg-zinc-950/50 px-6 py-4 sm:flex sm:flex-row-reverse border-t border-white/5">
                                <button type="button" onClick={() => setIsYahrzeitModalOpen(false)} className="mt-3 inline-flex w-full justify-center rounded-xl bg-zinc-800 px-5 py-2.5 text-sm font-bold text-white shadow-sm ring-1 ring-inset ring-white/10 hover:bg-zinc-700 sm:mt-0 sm:w-auto transition-all">סגור</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Aliyot Modal */}
            {isAliyahModalOpen && selectedMember && (
                <div className="fixed inset-0 z-50 w-screen overflow-y-auto backdrop-blur-md">
                    <div className="fixed inset-0 bg-black/60 transition-opacity" onClick={() => setIsAliyahModalOpen(false)}></div>
                    <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
                        <div className="relative transform overflow-hidden rounded-3xl bg-zinc-900 border border-white/10 text-right shadow-2xl shadow-black/50 transition-all sm:my-8 sm:w-full sm:max-w-xl">
                            <div className="bg-zinc-900 px-6 pb-6 pt-8">
                                <h3 className="text-2xl font-black leading-6 text-white mb-2 flex items-center gap-3">
                                    <BookOpen className="w-6 h-6 text-indigo-500" /> מעקב עליות
                                </h3>
                                <p className="text-zinc-400 mb-6 font-medium">עבור {selectedMember.firstName} {selectedMember.lastName}</p>

                                <form onSubmit={handleAddAliyah} className="bg-zinc-950/50 p-4 rounded-2xl border border-white/5 mb-6">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                                        <div>
                                            <label className="block text-xs font-bold text-zinc-500 mb-1">העליה בעצמה</label>
                                            <select required value={newAliyah.aliyahType} onChange={e => setNewAliyah({ ...newAliyah, aliyahType: e.target.value })} className="block w-full rounded-xl border-0 py-2 px-3 text-white ring-1 ring-inset ring-white/10 bg-zinc-900 focus:ring-2 focus:ring-indigo-500 text-sm">
                                                <option value="">בחר עליה</option>
                                                <option value="ראשון (כהן)">ראשון (כהן)</option>
                                                <option value="שני (לוי)">שני (לוי)</option>
                                                <option value="שלישי">שלישי</option>
                                                <option value="רביעי">רביעי</option>
                                                <option value="חמישי">חמישי</option>
                                                <option value="שישי">שישי</option>
                                                <option value="שביעי">שביעי</option>
                                                <option value="מפטיר">מפטיר</option>
                                                <option value="הגבהה">הגבהה גילילה</option>
                                                <option value="פתיחת הארון">פתיחת הארון</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-zinc-500 mb-1">פרשה / אירוע</label>
                                            <input type="text" required placeholder="למשל פרשת בראשית" value={newAliyah.parsha} onChange={e => setNewAliyah({ ...newAliyah, parsha: e.target.value })} className="block w-full rounded-xl border-0 py-2 px-3 text-white ring-1 ring-inset ring-white/10 bg-zinc-900 focus:ring-2 focus:ring-indigo-500 text-sm" />
                                        </div>
                                        <div className="col-span-2">
                                            <label className="block text-xs font-bold text-zinc-500 mb-1">תאריך</label>
                                            <input type="date" required value={newAliyah.date} onChange={e => setNewAliyah({ ...newAliyah, date: e.target.value })} className="block w-full rounded-xl border-0 py-2 px-3 text-white ring-1 ring-inset ring-white/10 bg-zinc-900 focus:ring-2 focus:ring-indigo-500 text-sm" dir="ltr" />
                                        </div>
                                    </div>
                                    <button type="submit" className="w-full rounded-xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 px-4 py-2 text-sm font-bold shadow-sm hover:bg-indigo-600/30 hover:text-white transition-all">שמור עליה</button>
                                </form>

                                <div className="space-y-3 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                                    {(aliyot || []).filter(a => a.memberId === selectedMember.id).map(a => (
                                        <div key={a.id} className="flex items-center justify-between p-3 rounded-xl bg-zinc-800/50 border border-white/5">
                                            <div>
                                                <div className="font-bold text-white text-sm">{a.aliyahType} <span className="text-indigo-400 text-xs">ב{a.parsha}</span></div>
                                                <div className="text-xs text-zinc-400 mt-1">{format(new Date(a.date), 'dd/MM/yyyy')}</div>
                                            </div>
                                            <button onClick={() => handleDeleteAliyah(a.id)} className="p-2 text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"><Trash2 className="w-4 h-4" /></button>
                                        </div>
                                    ))}
                                    {(aliyot || []).filter(a => a.memberId === selectedMember.id).length === 0 && (
                                        <div className="text-sm text-zinc-500 text-center py-4">לא הוזנו עליות לתורה.</div>
                                    )}
                                </div>
                            </div>
                            <div className="bg-zinc-950/50 px-6 py-4 sm:flex sm:flex-row-reverse border-t border-white/5">
                                <button type="button" onClick={() => setIsAliyahModalOpen(false)} className="mt-3 inline-flex w-full justify-center rounded-xl bg-zinc-800 px-5 py-2.5 text-sm font-bold text-white shadow-sm ring-1 ring-inset ring-white/10 hover:bg-zinc-700 sm:mt-0 sm:w-auto transition-all">סגור</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}
