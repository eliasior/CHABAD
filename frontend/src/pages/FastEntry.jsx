import { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Trash2, Save, Zap } from 'lucide-react';
import { ScrollReveal } from '../components/animations/ScrollReveal';
import TextScrollReveal from '../components/animations/TextScrollReveal';
import { triggerDataRefresh } from '../hooks/useDataRefresh';

const DONATION_TYPES = [
    'עליה לתורה',
    'מי שברך',
    'פתיחת הארון',
    'הגבהה וגלילה',
    'נדבה לבית הכנסת',
    'קידוש',
    'אחר'
];

export default function FastEntry() {
    const [members, setMembers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    // Initial single row
    const [rows, setRows] = useState([
        { id: 1, memberId: '', amount: '', description: DONATION_TYPES[0], customDescription: '', status: 'PENDING' }
    ]);

    useEffect(() => {
        const fetchMembers = async () => {
            try {
                const res = await axios.get('/members');
                setMembers(res.data);
            } catch (err) {
                setError('שגיאה בטעינת מתפללים, אנא רענן את העמוד.');
            } finally {
                setLoading(false);
            }
        };
        fetchMembers();
    }, []);

    const addRow = () => {
        setRows([
            ...rows,
            { id: Date.now(), memberId: '', amount: '', description: DONATION_TYPES[0], customDescription: '', status: 'PENDING' }
        ]);
    };

    const removeRow = (id) => {
        if (rows.length > 1) {
            setRows(rows.filter(row => row.id !== id));
        }
    };

    const updateRow = (id, field, value) => {
        setRows(rows.map(row => (row.id === id ? { ...row, [field]: value } : row)));
    };

    const handleSave = async () => {
        // Validate rows (must have member and amount)
        const validRows = rows.filter(row => row.memberId && row.amount && !isNaN(parseFloat(row.amount)));

        if (validRows.length === 0) {
            setError('יש למלא לפחות שורה אחת באופן תקין (שם מתפלל וסכום)');
            return;
        }

        setSaving(true);
        setError('');

        try {
            const payload = validRows.map(row => ({
                memberId: row.memberId,
                amount: parseFloat(row.amount),
                description: row.description === 'אחר' ? row.customDescription : row.description,
                status: 'PENDING' // Fast entry creates open debts
            }));

            await axios.post('/donations/bulk', { donations: payload });
            triggerDataRefresh('donations');
            // Scroll to ledger section
            const ledgerEl = document.getElementById('ledger');
            if (ledgerEl) ledgerEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } catch (err) {
            setError('שגיאה בשמירת הנתונים. נא לנסות שוב.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="py-6 md:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-screen">
            <ScrollReveal>
                <div className="sm:flex sm:items-center mb-12">
                    <div className="sm:flex-auto">
                        <div className="flex items-center gap-4 mb-2">
                            <div className="p-3 bg-indigo-500/10 rounded-xl ring-1 ring-indigo-500/20">
                                <Zap className="w-8 h-8 text-indigo-400" />
                            </div>
                            <TextScrollReveal textClassName="text-4xl font-black text-zinc-100 tracking-tight" blurStrength={2}>
                                הזנת קניות
                            </TextScrollReveal>
                        </div>
                        <p className="mt-2 text-lg text-zinc-400">
                            הזנה מהירה של תרומות והתחייבויות לשמירה בסטטוס "ממתין לתשלום".
                        </p>
                    </div>
                </div>
            </ScrollReveal>

            {error && (
                <div className="mt-4 rounded-md bg-red-50 p-4">
                    <div className="flex">
                        <div className="ml-3">
                            <h3 className="text-sm font-medium text-red-800">{error}</h3>
                        </div>
                    </div>
                </div>
            )}

            {loading ? (
                <div className="mt-8 text-center text-zinc-500">טוען נתונים...</div>
            ) : (
                <div className="mt-8 flow-root">
                    <div className="-mx-4 -my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
                        <div className="inline-block min-w-full py-2 align-middle sm:px-6 lg:px-8">
                            <div className="overflow-hidden shadow-2xl ring-1 ring-white/10 sm:rounded-2xl rounded-xl bg-zinc-900/50 backdrop-blur-sm border border-white/5">
                                <table className="min-w-full divide-y divide-white/5 relative">
                                    <thead className="bg-zinc-950/50">
                                        <tr>
                                            <th scope="col" className="py-4 pl-4 pr-6 text-right text-sm font-semibold text-zinc-300 w-1/4">מתפלל</th>
                                            <th scope="col" className="px-3 py-4 text-right text-sm font-semibold text-zinc-300 w-1/4">סוג תרומה</th>
                                            <th scope="col" className="px-3 py-4 text-right text-sm font-semibold text-zinc-300 w-1/4">סכום (₪)</th>
                                            <th scope="col" className="relative py-4 pl-6 pr-4 sm:pr-0 w-16">
                                                <span className="sr-only">פעולות</span>
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5 bg-transparent">
                                        {rows.map((row, index) => (
                                            <tr key={row.id} className="hover:bg-zinc-800/60 hover:shadow-lg transition-all duration-300 relative group">
                                                <td className="whitespace-nowrap py-4 pl-4 pr-6 text-sm">
                                                    <select
                                                        value={row.memberId}
                                                        onChange={(e) => updateRow(row.id, 'memberId', e.target.value)}
                                                        className="block w-full rounded-xl border-0 py-2.5 pl-3 pr-10 text-zinc-100 ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-indigo-500 bg-zinc-900/50 group-hover:bg-zinc-900 group-hover:ring-indigo-500/30 sm:text-sm sm:leading-6 font-medium transition-all duration-300"
                                                    >
                                                        <option value="" className="text-zinc-500">- בחר מתפלל -</option>
                                                        {members.map((member) => (
                                                            <option key={member.id} value={member.id}>
                                                                {member.firstName} {member.lastName || ''}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm text-zinc-400 flex flex-col gap-2">
                                                    <select
                                                        value={row.description}
                                                        onChange={(e) => updateRow(row.id, 'description', e.target.value)}
                                                        className="block w-full rounded-xl border-0 py-2.5 pl-3 pr-10 text-zinc-100 ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-indigo-500 bg-zinc-900/50 group-hover:bg-zinc-900 group-hover:ring-indigo-500/30 sm:text-sm sm:leading-6 transition-all duration-300"
                                                    >
                                                        {DONATION_TYPES.map(type => (
                                                            <option key={type} value={type}>{type}</option>
                                                        ))}
                                                    </select>
                                                    {row.description === 'אחר' && (
                                                        <input
                                                            type="text"
                                                            placeholder="פרט תרומה..."
                                                            value={row.customDescription}
                                                            onChange={(e) => updateRow(row.id, 'customDescription', e.target.value)}
                                                            className="block w-full rounded-xl border-0 py-2.5 pl-3 pr-3 text-zinc-100 ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-indigo-500 bg-zinc-900/50 group-hover:bg-zinc-900 group-hover:ring-indigo-500/30 sm:text-sm sm:leading-6 transition-all duration-300 placeholder:text-zinc-600"
                                                        />
                                                    )}
                                                </td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm text-zinc-400">
                                                    <div className="relative rounded-xl shadow-sm">
                                                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4">
                                                            <span className="text-zinc-500 sm:text-sm font-medium">₪</span>
                                                        </div>
                                                        <input
                                                            type="number"
                                                            min="0"
                                                            step="0.01"
                                                            value={row.amount}
                                                            onChange={(e) => updateRow(row.id, 'amount', e.target.value)}
                                                            className="block w-full rounded-xl border-0 py-2.5 pl-3 pr-10 text-zinc-100 ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-indigo-500 bg-zinc-900/50 group-hover:bg-zinc-900 group-hover:ring-indigo-500/30 sm:text-sm sm:leading-6 font-bold transition-all duration-300 placeholder:text-zinc-700"
                                                            placeholder="0.00"
                                                        />
                                                    </div>
                                                </td>
                                                <td className="relative whitespace-nowrap py-4 pl-6 pr-3 text-left text-sm font-medium">
                                                    {rows.length > 1 && (
                                                        <button
                                                            onClick={() => removeRow(row.id)}
                                                            className="text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 p-2 rounded-lg transition-colors ring-1 ring-transparent hover:ring-rose-500/30"
                                                        >
                                                            <Trash2 className="h-5 w-5" />
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Actions */}
            <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 border-t border-white/5 pt-6 sm:pt-8">
                <button
                    onClick={addRow}
                    className="inline-flex items-center gap-x-2 rounded-xl bg-indigo-500/10 px-5 py-3 text-sm font-bold text-indigo-400 shadow-sm hover:bg-indigo-500/20 hover:text-indigo-300 hover:scale-105 hover:shadow-indigo-500/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 border border-indigo-500/20 transition-all duration-300"
                >
                    <Plus className="-mr-0.5 h-5 w-5" aria-hidden="true" />
                    הוסף שורה חדשה
                </button>

                <button
                    onClick={handleSave}
                    disabled={saving || rows.length === 0}
                    className="inline-flex items-center gap-x-3 rounded-xl bg-emerald-600 px-8 py-3 text-base font-bold text-white shadow-lg shadow-emerald-900/20 hover:bg-emerald-500 hover:scale-105 hover:shadow-emerald-500/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:opacity-50 disabled:hover:scale-100 transition-all duration-300 active:scale-95"
                >
                    {saving ? 'בתהליך לשמירה...' : 'הוסף להמתנה לתשלום'}
                    <Save className="-ml-1 h-5 w-5 border-r border-emerald-500/50 pr-3" aria-hidden="true" />
                </button>
            </div>
        </div>
    );
}
