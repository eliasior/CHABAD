import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import AppLayout from './layouts/AppLayout';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Ledger from './pages/Ledger';
import FastEntry from './pages/FastEntry';
import Members from './pages/Members';
import Expenses from './pages/Expenses';
import DigitalBoard from './pages/DigitalBoard';
import SeatingChart from './pages/SeatingChart';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/board/:synagogueId" element={<DigitalBoard />} />

          <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/ledger" element={<Ledger />} />
            <Route path="/fast-entry" element={<FastEntry />} />
            <Route path="/members" element={<Members />} />
            <Route path="/expenses" element={<Expenses />} />
            <Route path="/seating" element={<SeatingChart />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
