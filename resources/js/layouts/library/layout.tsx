import { type ReactNode } from 'react';
import { Head } from '@inertiajs/react';
import LibNavbar from '@/components/library/lib-navbar';

interface Props {
    children: ReactNode;
    title?: string;
}

export default function LibraryLayout({ children, title = 'Bibliotheca' }: Props) {
    return (
        <div className="lib-layout">
            <Head title={title}>
                <meta name="description" content="Neo-Classical eLibrary — Discover, collect, and track your reading journey." />
            </Head>

            {/* Ambient glow corners */}
            <div className="glow-corner-tl" />
            <div className="glow-corner-br" />

            <LibNavbar />

            <main className="relative z-10 mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                {children}
            </main>

            <footer className="relative z-10 mt-16 border-t border-[rgba(201,168,76,0.15)] py-8 text-center">
                <p style={{ fontFamily: 'var(--font-serif)', color: 'rgba(201,168,76,0.5)', fontSize: '0.85rem', fontStyle: 'italic' }}>
                    "A reader lives a thousand lives before he dies."
                </p>
                <p className="section-label mt-2" style={{ color: 'rgba(245,239,224,0.25)' }}>
                    Bibliotheca © {new Date().getFullYear()}
                </p>
            </footer>
        </div>
    );
}
