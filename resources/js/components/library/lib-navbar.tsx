import { useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { BookOpen, Library, Search, Menu, X, User, LogOut } from 'lucide-react';

type PageProps = { auth: { user: { name: string } | null } };

export default function LibNavbar() {
    const { auth } = usePage<PageProps>().props;
    const [open, setOpen] = useState(false);

    const links = [
        { href: '/', label: 'Home', icon: BookOpen },
        { href: '/library/search', label: 'Search', icon: Search },
        { href: '/library', label: 'My Library', icon: Library },
    ];

    return (
        <nav className="lib-navbar">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="flex h-16 items-center justify-between">
                    <Link href="/" className="group flex items-center gap-3">
                        <div className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[rgba(201,168,76,0.4)] bg-[rgba(201,168,76,0.08)] transition-all group-hover:border-[rgba(201,168,76,0.8)]">
                            <BookOpen size={18} style={{ color: 'var(--lib-gold)' }} />
                        </div>
                        <p style={{ fontFamily: 'var(--font-serif)', color: 'var(--lib-gold-light)', fontSize: '1.2rem', lineHeight: 1 }}>
                            Bibliotheca
                        </p>
                    </Link>

                    <div className="hidden items-center gap-1 md:flex">
                        {links.map(({ href, label, icon: Icon }) => (
                            <Link key={href} href={href}
                                className="flex items-center gap-1.5 rounded-md px-3 py-2 transition-colors hover:bg-[rgba(201,168,76,0.08)]"
                                style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', letterSpacing: '0.08em', color: 'rgba(245,239,224,0.7)' }}>
                                <Icon size={13} />{label}
                            </Link>
                        ))}
                    </div>

                    <div className="hidden items-center gap-3 md:flex">
                        {auth.user ? (
                            <>
                                <span className="section-label flex items-center gap-1.5">
                                    <User size={11} />{auth.user.name}
                                </span>
                                <Link href="/logout" method="post" as="button" className="btn-ghost-gold py-1.5 px-3">
                                    <LogOut size={11} />Logout
                                </Link>
                            </>
                        ) : (
                            <>
                                <Link href="/login" className="btn-ghost-gold py-1.5 px-3">Login</Link>
                                <Link href="/register" className="btn-gold py-1.5 px-3">Register</Link>
                            </>
                        )}
                    </div>

                    <button className="btn-ghost-gold p-2 md:hidden" onClick={() => setOpen(!open)}>
                        {open ? <X size={18} /> : <Menu size={18} />}
                    </button>
                </div>
            </div>

            {open && (
                <div className="border-t border-[rgba(201,168,76,0.2)] px-4 py-3 md:hidden">
                    <div className="space-y-1">
                        {links.map(({ href, label, icon: Icon }) => (
                            <Link key={href} href={href} onClick={() => setOpen(false)}
                                className="flex items-center gap-2 rounded-md px-3 py-2.5 hover:bg-[rgba(201,168,76,0.08)]"
                                style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'rgba(245,239,224,0.8)' }}>
                                <Icon size={14} />{label}
                            </Link>
                        ))}
                    </div>
                    <div className="mt-3 flex gap-2 border-t border-[rgba(201,168,76,0.15)] pt-3">
                        {auth.user ? (
                            <Link href="/logout" method="post" as="button" className="btn-ghost-gold w-full justify-center">
                                <LogOut size={12} />Logout
                            </Link>
                        ) : (
                            <>
                                <Link href="/login" className="btn-ghost-gold flex-1 justify-center">Login</Link>
                                <Link href="/register" className="btn-gold flex-1 justify-center">Register</Link>
                            </>
                        )}
                    </div>
                </div>
            )}
        </nav>
    );
}
