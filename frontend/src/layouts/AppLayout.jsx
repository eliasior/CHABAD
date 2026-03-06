import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { LayoutDashboard, Wallet, Users, ReceiptText, LogOut, Zap, Armchair, CalendarDays, User, MoreHorizontal, X } from 'lucide-react';
import clsx from 'clsx';
import MainLayout from './MainLayout';
import ProfileModal from '../components/ProfileModal';
import SoftOrFooter from '../components/SoftOrFooter';

const navigation = [
    { name: 'לוח בקרה', id: 'dashboard', icon: LayoutDashboard },
    { name: 'הזנת קניות', id: 'fast-entry', icon: Zap },
    { name: 'המתנה לתשלום', id: 'ledger', icon: Wallet },
    { name: 'מתפללים', id: 'members', icon: Users },
    { name: 'הוצאות', id: 'expenses', icon: ReceiptText },
    { name: 'מפת הושבה', id: 'seating', icon: Armchair },
    { name: 'לוח שנה', id: 'calendar', icon: CalendarDays },
];

// Bottom tab bar shows first 4 items + "More" on mobile
const MOBILE_TAB_COUNT = 4;

export default function AppLayout() {
    const { user, logout } = useContext(AuthContext);
    const [activeSection, setActiveSection] = useState('dashboard');
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);

    // Intersection Observer to highlight the active section in the sidebar
    useEffect(() => {
        const observers = [];
        const observerCallback = (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    setActiveSection(entry.target.id);
                }
            });
        };

        const observerOptions = {
            root: null,
            rootMargin: '-50% 0px -50% 0px',
            threshold: 0
        };

        const observer = new IntersectionObserver(observerCallback, observerOptions);

        navigation.forEach(item => {
            const el = document.getElementById(item.id);
            if (el) {
                observer.observe(el);
                observers.push(el);
            }
        });

        return () => {
            observers.forEach(el => observer.unobserve(el));
        };
    }, []);

    const scrollToSection = (e, id) => {
        e.preventDefault();
        setIsMoreMenuOpen(false);
        const element = document.getElementById(id);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' });
            window.history.pushState(null, '', `/#${id}`);
        }
    };

    const mobileTabItems = navigation.slice(0, MOBILE_TAB_COUNT);
    const mobileMoreItems = navigation.slice(MOBILE_TAB_COUNT);

    return (
        <div className="flex flex-col md:flex-row h-screen w-full bg-zinc-950 overflow-hidden text-white" dir="rtl">

            {/* ===== Desktop Sidebar (hidden on mobile) ===== */}
            <aside className="hidden md:flex w-64 bg-zinc-900 border-l border-white/10 flex-col justify-between sticky top-0 h-screen overflow-y-auto">
                <div>
                    <div className="flex h-20 items-center justify-center border-b border-white/10 px-6">
                        <h1 className="text-2xl font-black bg-gradient-to-l from-indigo-400 to-purple-400 bg-clip-text text-transparent truncate">
                            {user?.synagogueName || 'קהילה'}
                        </h1>
                    </div>
                    <nav className="flex-1 space-y-2 px-4 py-8">
                        {navigation.map((item) => {
                            const isActive = activeSection === item.id;
                            return (
                                <a
                                    key={item.name}
                                    href={`#${item.id}`}
                                    onClick={(e) => scrollToSection(e, item.id)}
                                    className={clsx(
                                        isActive ? 'bg-indigo-600/20 text-indigo-400 ring-1 ring-indigo-500/30 shadow-lg shadow-indigo-900/10' : 'text-zinc-400 hover:bg-zinc-800/80 hover:text-white hover:backdrop-blur-sm',
                                        'group flex items-center rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-300 transform hover:scale-[1.02]'
                                    )}
                                >
                                    <item.icon
                                        className={clsx(
                                            isActive ? 'text-indigo-400 scale-110 drop-shadow-md' : 'text-zinc-500 group-hover:text-zinc-300',
                                            'ml-4 h-5 w-5 flex-shrink-0 transition-all duration-300 will-change-transform'
                                        )}
                                        aria-hidden="true"
                                    />
                                    {item.name}
                                </a>
                            );
                        })}
                    </nav>
                </div>
                <div className="border-t border-white/10 p-6 bg-zinc-900/50 backdrop-blur-md space-y-3">
                    {/* Profile Button */}
                    <button
                        onClick={() => setIsProfileOpen(true)}
                        className="flex w-full items-center text-sm font-bold text-zinc-300 truncate hover:bg-zinc-800/80 hover:backdrop-blur-sm rounded-xl px-3 py-3 transition-all duration-300 group hover:shadow-lg"
                    >
                        <div className="w-8 h-8 rounded-full bg-indigo-600/30 flex items-center justify-center text-indigo-400 ml-3 group-hover:bg-indigo-500/40 group-hover:text-indigo-300 transition-colors">
                            {user?.name?.charAt(0) || 'ג'}
                        </div>
                        <span className="flex-1 text-right">{user?.name}</span>
                        <User className="w-4 h-4 text-zinc-500 group-hover:text-zinc-300 transition-colors" />
                    </button>

                    {/* Logout */}
                    <button
                        onClick={logout}
                        className="flex w-full items-center justify-center rounded-xl px-4 py-3 text-sm font-medium text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors border border-red-500/20"
                    >
                        <LogOut className="ml-2 h-4 w-4" />
                        התנתקות מאובטחת
                    </button>
                </div>
            </aside>

            {/* ===== Mobile Top Header (hidden on desktop) ===== */}
            <header className="md:hidden flex items-center justify-between bg-zinc-900/95 backdrop-blur-xl border-b border-white/10 px-4 h-14 sticky top-0 z-40" style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}>
                <h1 className="text-lg font-black bg-gradient-to-l from-indigo-400 to-purple-400 bg-clip-text text-transparent truncate">
                    {user?.synagogueName || 'קהילה'}
                </h1>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setIsProfileOpen(true)}
                        className="w-9 h-9 rounded-full bg-indigo-600/30 flex items-center justify-center text-indigo-400 text-sm font-bold"
                    >
                        {user?.name?.charAt(0) || 'ג'}
                    </button>
                    <button
                        onClick={logout}
                        className="w-9 h-9 rounded-full flex items-center justify-center text-red-400 hover:bg-red-500/10 transition-colors"
                        title="התנתקות"
                    >
                        <LogOut className="h-4 w-4" />
                    </button>
                </div>
            </header>

            {/* ===== Main Content Area ===== */}
            <main className="flex-1 overflow-y-auto scroll-smooth bg-zinc-950 md:pb-0 mobile-page-padding" id="main-scroll-container">
                <MainLayout />
                {/* SoftOr Footer at bottom of content */}
                <div className="flex justify-center py-6 border-t border-white/5 mt-8">
                    <SoftOrFooter />
                </div>
            </main>

            {/* ===== Mobile Bottom Tab Bar (hidden on desktop) ===== */}
            <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-zinc-900/95 backdrop-blur-xl border-t border-white/10 pb-safe">
                <div className="flex items-center justify-around h-16 px-1">
                    {mobileTabItems.map((item) => {
                        const isActive = activeSection === item.id;
                        return (
                            <a
                                key={item.id}
                                href={`#${item.id}`}
                                onClick={(e) => scrollToSection(e, item.id)}
                                className={clsx(
                                    'flex flex-col items-center justify-center gap-0.5 px-2 py-1 rounded-xl transition-all duration-200 flex-1 min-h-[44px]',
                                    isActive ? 'text-indigo-400' : 'text-zinc-500 active:text-zinc-300'
                                )}
                            >
                                <item.icon className={clsx('w-5 h-5 transition-transform', isActive && 'scale-110')} />
                                <span className="text-[10px] font-bold leading-tight truncate">{item.name}</span>
                                {isActive && <div className="w-1 h-1 rounded-full bg-indigo-400 mt-0.5" />}
                            </a>
                        );
                    })}
                    {/* More Button */}
                    <button
                        onClick={() => setIsMoreMenuOpen(!isMoreMenuOpen)}
                        className={clsx(
                            'flex flex-col items-center justify-center gap-0.5 px-2 py-1 rounded-xl transition-all duration-200 flex-1 min-h-[44px]',
                            isMoreMenuOpen || mobileMoreItems.some(mi => mi.id === activeSection)
                                ? 'text-indigo-400'
                                : 'text-zinc-500 active:text-zinc-300'
                        )}
                    >
                        <MoreHorizontal className="w-5 h-5" />
                        <span className="text-[10px] font-bold leading-tight">עוד</span>
                    </button>
                </div>
            </nav>

            {/* ===== Mobile "More" Dropdown ===== */}
            {isMoreMenuOpen && (
                <div className="md:hidden fixed inset-0 z-[45]" onClick={() => setIsMoreMenuOpen(false)}>
                    <div className="absolute bottom-20 left-4 right-4 mb-safe bg-zinc-900 border border-white/10 rounded-2xl shadow-2xl shadow-black/50 overflow-hidden" onClick={(e) => e.stopPropagation()}>
                        {mobileMoreItems.map((item) => {
                            const isActive = activeSection === item.id;
                            return (
                                <a
                                    key={item.id}
                                    href={`#${item.id}`}
                                    onClick={(e) => scrollToSection(e, item.id)}
                                    className={clsx(
                                        'flex items-center gap-4 px-5 py-4 border-b border-white/5 last:border-b-0 transition-colors',
                                        isActive ? 'bg-indigo-600/10 text-indigo-400' : 'text-zinc-300 active:bg-zinc-800'
                                    )}
                                >
                                    <item.icon className={clsx('w-5 h-5', isActive ? 'text-indigo-400' : 'text-zinc-500')} />
                                    <span className="font-semibold text-sm">{item.name}</span>
                                </a>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Profile Modal */}
            <ProfileModal isOpen={isProfileOpen} onClose={() => setIsProfileOpen(false)} />
        </div>
    );
}
