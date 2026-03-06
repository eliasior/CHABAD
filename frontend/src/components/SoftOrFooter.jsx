import { useState } from 'react';
import { X, Mail, MessageCircle, ExternalLink } from 'lucide-react';

export default function SoftOrFooter({ className = '' }) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            <button
                onClick={() => setIsOpen(true)}
                className={`text-xs text-zinc-600 hover:text-zinc-400 transition-colors duration-300 font-medium tracking-wide ${className}`}
            >
                Created by <span className="text-zinc-500 hover:text-indigo-400 transition-colors font-bold">SoftOr</span> · Powered by <span className="text-zinc-500 hover:text-indigo-400 transition-colors font-bold">OrGroup</span>
            </button>

            {/* Contact Modal */}
            {isOpen && (
                <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 backdrop-blur-md" onClick={() => setIsOpen(false)}>
                    <div className="fixed inset-0 bg-black/60" />
                    <div
                        className="relative bg-zinc-900 border border-white/10 rounded-2xl sm:rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                        dir="rtl"
                    >
                        {/* Header */}
                        <div className="bg-gradient-to-l from-indigo-600/20 to-purple-600/20 px-6 py-5 border-b border-white/10">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="text-lg font-black text-white">צור קשר</h3>
                                    <p className="text-xs text-zinc-400 mt-1">SoftOr · OrGroup</p>
                                </div>
                                <button
                                    onClick={() => setIsOpen(false)}
                                    className="p-2 rounded-xl hover:bg-white/10 text-zinc-400 hover:text-white transition-colors"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                        </div>

                        {/* Content */}
                        <div className="p-6 space-y-4">
                            {/* Email */}
                            <a
                                href="mailto:aurorasgym@gmail.com"
                                className="flex items-center gap-4 p-4 rounded-2xl bg-zinc-800/50 border border-white/5 hover:border-indigo-500/30 hover:bg-zinc-800 transition-all duration-300 group"
                            >
                                <div className="w-11 h-11 rounded-xl bg-indigo-500/10 flex items-center justify-center group-hover:bg-indigo-500/20 transition-colors">
                                    <Mail className="w-5 h-5 text-indigo-400" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs font-bold text-zinc-500 mb-0.5">אימייל</p>
                                    <p className="text-sm font-semibold text-white truncate" dir="ltr">aurorasgym@gmail.com</p>
                                </div>
                                <ExternalLink className="w-4 h-4 text-zinc-600 group-hover:text-indigo-400 transition-colors flex-shrink-0" />
                            </a>

                            {/* WhatsApp */}
                            <a
                                href="https://wa.me/972503329866"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-4 p-4 rounded-2xl bg-zinc-800/50 border border-white/5 hover:border-emerald-500/30 hover:bg-zinc-800 transition-all duration-300 group"
                            >
                                <div className="w-11 h-11 rounded-xl bg-emerald-500/10 flex items-center justify-center group-hover:bg-emerald-500/20 transition-colors">
                                    <MessageCircle className="w-5 h-5 text-emerald-400" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs font-bold text-zinc-500 mb-0.5">וואטסאפ</p>
                                    <p className="text-sm font-semibold text-white" dir="ltr">+972 50-332-9866</p>
                                </div>
                                <ExternalLink className="w-4 h-4 text-zinc-600 group-hover:text-emerald-400 transition-colors flex-shrink-0" />
                            </a>
                        </div>

                        {/* Footer */}
                        <div className="px-6 pb-5 pt-2">
                            <p className="text-[10px] text-zinc-600 text-center">© {new Date().getFullYear()} SoftOr · OrGroup. All rights reserved.</p>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
