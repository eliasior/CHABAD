import { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, Building, User } from 'lucide-react';

export default function Login() {
    const [isLogin, setIsLogin] = useState(true);
    const [error, setError] = useState('');
    const [loadingLocal, setLoadingLocal] = useState(false);

    const { login, registerSynagogue } = useContext(AuthContext);
    const navigate = useNavigate();

    // Login State
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    // Register State
    const [synagogueName, setSynagogueName] = useState('');
    const [synagogueAddress, setSynagogueAddress] = useState('');
    const [userName, setUserName] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoadingLocal(true);

        try {
            if (isLogin) {
                await login(email, password);
            } else {
                await registerSynagogue({
                    synagogueName,
                    synagogueAddress,
                    userName,
                    email,
                    password
                });
            }
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'שגיאה בהתחברות. נסה שוב.');
        } finally {
            setLoadingLocal(false);
        }
    };

    return (
        <div className="flex min-h-screen w-full items-center justify-center bg-gradient-to-br from-indigo-50 to-blue-100 px-4 py-8" style={{ paddingTop: 'env(safe-area-inset-top, 0px)', paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}>
            <div className="w-full max-w-md rounded-2xl bg-white p-6 sm:p-8 shadow-2xl ring-1 ring-gray-900/5">
                <div className="mb-8 text-center">
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-indigo-700">
                        {isLogin ? 'התחברות לגבאי' : 'הרשמת בית כנסת'}
                    </h1>
                    <p className="mt-2 text-sm text-gray-500">
                        {isLogin ? 'ניהול בית הכנסת שלך בקליק' : 'הקם את המערכת שלך עכשיו'}
                    </p>
                </div>

                {error && (
                    <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600 border border-red-200">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    {!isLogin && (
                        <>
                            <div className="relative">
                                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                                    <Building className="h-5 w-5 text-gray-400" />
                                </div>
                                <input
                                    type="text"
                                    required
                                    placeholder="שם בית הכנסת"
                                    className="block w-full rounded-lg border-0 py-2.5 pr-10 pl-3 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                                    value={synagogueName}
                                    onChange={(e) => setSynagogueName(e.target.value)}
                                />
                            </div>

                            <div className="relative">
                                <input
                                    type="text"
                                    placeholder="כתובת בית הכנסת (אופציונלי)"
                                    className="block w-full rounded-lg border-0 py-2.5 pr-3 pl-3 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                                    value={synagogueAddress}
                                    onChange={(e) => setSynagogueAddress(e.target.value)}
                                />
                            </div>

                            <div className="relative">
                                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                                    <User className="h-5 w-5 text-gray-400" />
                                </div>
                                <input
                                    type="text"
                                    required
                                    placeholder="שם הגבאי (שלך)"
                                    className="block w-full rounded-lg border-0 py-2.5 pr-10 pl-3 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                                    value={userName}
                                    onChange={(e) => setUserName(e.target.value)}
                                />
                            </div>
                        </>
                    )}

                    <div className="relative">
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                            <Mail className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                            type="email"
                            required
                            placeholder="אימייל"
                            className="block w-full rounded-lg border-0 py-2.5 pr-10 pl-3 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>

                    <div className="relative">
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                            <Lock className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                            type="password"
                            required
                            placeholder="סיסמה"
                            className="block w-full rounded-lg border-0 py-2.5 pr-10 pl-3 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loadingLocal}
                        className="flex w-full justify-center rounded-lg bg-indigo-600 px-3 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-50 transition-colors"
                    >
                        {loadingLocal ? 'טוען...' : (isLogin ? 'הכנס' : 'הרשם וצור מערכת')}
                    </button>
                </form>

                <div className="mt-6 text-center text-sm">
                    <button
                        onClick={() => {
                            setIsLogin(!isLogin);
                            setError('');
                        }}
                        className="font-medium text-indigo-600 hover:text-indigo-500 transition-colors"
                    >
                        {isLogin ? 'אין לך חשבון? הירשם כעת' : 'כבר רשום? התחבר כאן'}
                    </button>
                </div>
            </div>
        </div>
    );
}
