import React from 'react';
import Link from 'next/link';

interface LegalLayoutProps {
  activePath: '/privacy-policy' | '/terms-and-conditions' | '/delete-account';
  badge: string;
  title: string;
  intro: React.ReactNode;
  meta: React.ReactNode[];
  toc?: { id: string; label: string }[];
  children: React.ReactNode;
}

export default function LegalLayout({
  activePath,
  badge,
  title,
  intro,
  meta,
  toc,
  children,
}: LegalLayoutProps) {
  const navItems: { href: LegalLayoutProps['activePath']; label: string }[] = [
    { href: '/privacy-policy', label: 'Privacy Policy' },
    { href: '/terms-and-conditions', label: 'Terms & Conditions' },
    { href: '/delete-account', label: 'Delete Account' },
  ];

  return (
    <div className="min-h-screen bg-[#05070b] text-[#f9fafb]">
      {/* Sticky Topbar */}
      <header className="sticky top-0 z-20 border-b border-[rgba(223,183,108,0.22)] bg-[#0a0f18]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[980px] flex-wrap items-center justify-between gap-4 px-5 py-3.5">
          <Link href="/" className="inline-flex items-center gap-3">
            <img
              src="/icons/Icon-192.png"
              alt="KhelaHost Logo"
              className="h-9.5 w-9.5 rounded-[10px] border border-[#dfb76c]/45 object-cover"
            />
            <div>
              <div className="font-display text-[18px] leading-tight font-extrabold tracking-[0.5px] text-white">
                KHELA<span className="text-[#dfb76c]">HOST</span>
              </div>
              <div className="text-[10px] font-bold tracking-[1px] text-[#7a5f26] uppercase">
                VIP Tournament Club
              </div>
            </div>
          </Link>

          <nav className="flex flex-wrap items-center gap-2" aria-label="Legal navigation">
            {navItems.map((item) => {
              const active = activePath === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-[10px] border px-3.5 py-2 text-[13px] font-semibold transition ${
                    active
                      ? 'border-[rgba(223,183,108,0.22)] bg-[#dfb76c]/14 text-[#f7e6c4]'
                      : 'border-transparent text-[#c0cad8] hover:bg-[#dfb76c]/8 hover:text-[#f7e6c4]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/"
              className="gold-gradient-bg font-display rounded-[10px] px-4 py-2 text-[13px] font-extrabold text-[#090c12] transition hover:-translate-y-0.5 hover:shadow-[0_6px_20px_rgba(223,183,108,0.28)]"
            >
              Open App
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-[980px] px-5 pt-9 pb-16">
        {/* Hero Card */}
        <section className="mb-6 rounded-[22px] border border-[rgba(223,183,108,0.22)] bg-gradient-to-br from-[#131b2c] to-[#090d16] p-7 shadow-[0_18px_40px_rgba(0,0,0,0.45)] sm:p-8">
          <div className="mb-3.5 inline-flex items-center rounded-full border border-[#dfb76c]/40 bg-[#dfb76c]/14 px-3 py-1 text-[11px] font-extrabold tracking-[0.9px] text-[#f7e6c4] uppercase">
            {badge}
          </div>
          <h1 className="font-display text-[28px] leading-tight font-extrabold tracking-[-0.5px] text-[#f9fafb] sm:text-[36px]">
            {title}
          </h1>
          <p className="mt-2.5 max-w-[760px] text-[15px] leading-relaxed text-[#c0cad8]">
            {intro}
          </p>
          <div className="mt-4.5 flex flex-wrap gap-x-5 gap-y-2 border-t border-[#161e2e] pt-4 text-[12.5px] text-[#6b7a90]">
            {meta.map((item, i) => (
              <span key={i}>{item}</span>
            ))}
          </div>
        </section>

        {/* Layout Grid */}
        {toc && toc.length > 0 ? (
          <div className="grid items-start gap-6 md:grid-cols-[240px_1fr]">
            <aside className="rounded-[18px] border border-[#1a2336] bg-[#0a0f18] p-4.5 md:sticky md:top-21">
              <div className="font-display mb-3 text-[11px] font-extrabold tracking-[1px] text-[#dfb76c] uppercase">
                On This Page
              </div>
              <ul className="space-y-1">
                {toc.map((entry) => (
                  <li key={entry.id}>
                    <a
                      href={`#${entry.id}`}
                      className="block rounded-lg px-2.5 py-1.5 text-[13px] text-[#c0cad8] transition hover:bg-[#111726] hover:text-[#f7e6c4]"
                    >
                      {entry.label}
                    </a>
                  </li>
                ))}
              </ul>
            </aside>
            <div className="space-y-4.5">{children}</div>
          </div>
        ) : (
          <div className="space-y-4.5">{children}</div>
        )}
      </main>

      {/* Footer */}
      <footer className="mx-auto flex max-w-[980px] flex-wrap items-center justify-between gap-3 border-t border-[#161e2e] px-5 pt-5.5 pb-10 text-[12.5px] text-[#6b7a90]">
        <span>© 2026 KhelaHost. All rights reserved.</span>
        <div className="flex flex-wrap gap-4">
          <Link href="/privacy-policy" className="text-[#c0cad8] hover:text-[#dfb76c]">
            Privacy Policy
          </Link>
          <Link href="/terms-and-conditions" className="text-[#c0cad8] hover:text-[#dfb76c]">
            Terms &amp; Conditions
          </Link>
          <Link href="/delete-account" className="text-[#c0cad8] hover:text-[#dfb76c]">
            Delete Account
          </Link>
          <Link href="/" className="text-[#c0cad8] hover:text-[#dfb76c]">
            Launch KhelaHost
          </Link>
        </div>
      </footer>
    </div>
  );
}

export function LegalSection({
  id,
  num,
  title,
  children,
}: {
  id: string;
  num: number;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <article
      id={id}
      className="scroll-mt-24 rounded-[18px] border border-[#1a2336] bg-gradient-to-br from-[#0d1320] to-[#080c14] p-6"
    >
      <h2 className="font-display mb-3 flex items-center gap-2.5 text-[18px] font-bold text-[#f7e6c4]">
        <span className="inline-flex h-6.5 min-w-6.5 items-center justify-center rounded-lg border border-[#dfb76c]/35 bg-[#dfb76c]/15 text-[12px] font-extrabold text-[#dfb76c]">
          {num}
        </span>
        {title}
      </h2>
      <div className="space-y-3 text-[14.5px] leading-[1.7] text-[#c0cad8] [&_code]:rounded [&_code]:bg-[#111726] [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-[13px] [&_code]:text-[#f7e6c4] [&_li]:mb-2 [&_strong]:text-[#f9fafb] [&_ul]:ml-5 [&_ul]:list-disc">
        {children}
      </div>
    </article>
  );
}
