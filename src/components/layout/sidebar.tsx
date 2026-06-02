'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  TrendingUp,
  TrendingDown,
  Target,
  FileText,
  Receipt,
  Building2,
  BarChart3,
  Database,
  Settings,
  ChevronDown,
  ChevronRight,
  BookOpen,
  Tag,
  Users,
  History,
  Banknote,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState } from 'react';

interface NavItem {
  label: string;
  href?: string;
  icon: React.ElementType;
  children?: { label: string; href: string }[];
}

const navItems: NavItem[] = [
  { label: 'Dashboard', href: '/', icon: LayoutDashboard },
  {
    label: 'Transaksi',
    icon: Banknote,
    children: [
      { label: 'Pemasukan', href: '/transaksi/pemasukan' },
      { label: 'Pengeluaran', href: '/transaksi/pengeluaran' },
    ],
  },
  { label: 'Anggaran', href: '/anggaran', icon: Target },
  { label: 'Piutang (Invoice)', href: '/piutang', icon: FileText },
  { label: 'Utang (Tagihan)', href: '/utang', icon: Receipt },
  { label: 'Bank', href: '/bank', icon: Building2 },
  { label: 'Laporan', href: '/laporan', icon: BarChart3 },
  {
    label: 'Master Data',
    icon: Database,
    children: [
      { label: 'Akun (CoA)', href: '/master-data/akun' },
      { label: 'Kategori', href: '/master-data/kategori' },
      { label: 'Departemen', href: '/master-data/departemen' },
    ],
  },
  {
    label: 'Pengaturan',
    icon: Settings,
    children: [
      { label: 'Pengguna', href: '/pengaturan/pengguna' },
    ],
  },
  { label: 'Audit Trail', href: '/audit-trail', icon: History },
];

export function Sidebar() {
  const pathname = usePathname();
  const [openSections, setOpenSections] = useState<string[]>(['Transaksi', 'Master Data']);

  const toggleSection = (label: string) => {
    setOpenSections((prev) =>
      prev.includes(label) ? prev.filter((s) => s !== label) : [...prev, label]
    );
  };

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  return (
    <div className="w-64 min-h-screen bg-[#1e3a5f] text-white flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-[#2d4f7a]">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-400 rounded-lg flex items-center justify-center">
            <BookOpen className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-none">FinanceSheet</h1>
            <p className="text-xs text-blue-300">Pro</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 overflow-y-auto">
        {navItems.map((item) => (
          <div key={item.label}>
            {item.href ? (
              <Link
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-6 py-2.5 text-sm transition-colors',
                  isActive(item.href)
                    ? 'bg-[#2563eb] text-white'
                    : 'text-blue-200 hover:bg-[#2d4f7a] hover:text-white'
                )}
              >
                <item.icon className="w-4 h-4 flex-shrink-0" />
                {item.label}
              </Link>
            ) : (
              <>
                <button
                  onClick={() => toggleSection(item.label)}
                  className="w-full flex items-center gap-3 px-6 py-2.5 text-sm text-blue-200 hover:bg-[#2d4f7a] hover:text-white transition-colors"
                >
                  <item.icon className="w-4 h-4 flex-shrink-0" />
                  <span className="flex-1 text-left">{item.label}</span>
                  {openSections.includes(item.label) ? (
                    <ChevronDown className="w-4 h-4" />
                  ) : (
                    <ChevronRight className="w-4 h-4" />
                  )}
                </button>
                {openSections.includes(item.label) && item.children && (
                  <div className="bg-[#162d4a]">
                    {item.children.map((child) => (
                      <Link
                        key={child.href}
                        href={child.href}
                        className={cn(
                          'flex items-center gap-3 pl-14 pr-6 py-2 text-sm transition-colors',
                          isActive(child.href)
                            ? 'bg-[#2563eb] text-white'
                            : 'text-blue-300 hover:bg-[#2d4f7a] hover:text-white'
                        )}
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-[#2d4f7a]">
        <p className="text-xs text-blue-400 text-center">v1.0.0 © 2026</p>
      </div>
    </div>
  );
}
