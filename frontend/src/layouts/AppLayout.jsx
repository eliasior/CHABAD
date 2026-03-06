import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { LayoutDashboard, Wallet, Users, ReceiptText, LogOut, Zap, Armchair, CalendarDays, User } from 'lucide-react';
import clsx from 'clsx';
import MainLayout from './MainLayout';
import ProfileModal from '../components/ProfileModal';

const navigation = [
    { name: 'לוח בקרה', id: 'dashboard', icon: LayoutDashboard },
    { name: 'הזנת קניות', id: 'fast-entry', icon: Zap },
    { name: 'המתנה לתשלום', id: 'ledger', icon: Wallet },
    { name: 'מתפללים', id: 'members', icon: Users },
    { name: 'הוצאות', id: 'expenses', icon: ReceiptText },
    { name: 'מפת הושבה', id: 'seating', icon: Armchair },
    { name: 'לוח שנה', id: 'calendar', icon: CalendarDays },
];

export default function AppLayout() {
    const { user, logout } = useContext(AuthContext);
    const [activeSection, setActiveSection] = useState('dashboard');
    const [isProfileOpen, setIsProfileOpen] = useState(false);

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
        const element = document.getElementById(id);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' });
            window.history.pushState(null, '', `/#${id}`);
        }
    };

    return (
        <div className="flex h-screen w-full bg-zinc-950 overflow-hidden text-white" dir="rtl">
            {/* Sidebar */}
            <aside className="w-64 bg-zinc-900 border-l border-white/10 flex flex-col justify-between sticky top-0 h-screen overflow-y-auto">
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

            {/* Main Content Area - Scrollable */}
            <main className="flex-1 overflow-y-auto scroll-smooth bg-zinc-950" id="main-scroll-container">
                <MainLayout />
            </main>

            {/* Profile Modal */}
            <ProfileModal isOpen={isProfileOpen} onClose={() => setIsProfileOpen(false)} />
        </div>
    );
}
