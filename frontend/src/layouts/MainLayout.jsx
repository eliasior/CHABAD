import Dashboard from '../pages/Dashboard';
import FastEntry from '../pages/FastEntry';
import Ledger from '../pages/Ledger';
import Members from '../pages/Members';
import Expenses from '../pages/Expenses';
import SeatingChart from '../pages/SeatingChart';
import Calendar from '../pages/Calendar';

export default function MainLayout() {
    return (
        <div className="flex flex-col min-h-screen bg-zinc-950 w-full transition-colors duration-300">
            <main className="w-full flex flex-col gap-24 pb-32">
                <section id="dashboard" className="scroll-mt-24 w-full">
                    <Dashboard />
                </section>

                <section id="fast-entry" className="scroll-mt-24 w-full">
                    <FastEntry />
                </section>

                <section id="ledger" className="scroll-mt-24 w-full">
                    <Ledger />
                </section>

                <section id="members" className="scroll-mt-24 w-full">
                    <Members />
                </section>

                <section id="expenses" className="scroll-mt-24 w-full">
                    <Expenses />
                </section>

                <section id="seating" className="scroll-mt-24 w-full">
                    <SeatingChart />
                </section>

                <section id="calendar" className="scroll-mt-24 w-full">
                    <Calendar />
                </section>
            </main>
        </div>
    );
}
