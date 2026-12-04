import { memo, useState, useEffect, type RefObject } from 'react';
import { Menu, X, ArrowUpRight, Mail, Phone } from 'lucide-react';
import { BRAND } from '../data/portfolioData';
import { SocialBrandIcon } from './SocialIcons';

export interface NavItem {
  id: string;
  label: string;
  number: string;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', number: '01' },
  { id: 'about', label: 'About', number: '02' },
  { id: 'services', label: 'Services', number: '03' },
  { id: 'work', label: 'Work', number: '04' },
  { id: 'process', label: 'Process', number: '05' },
  { id: 'contact', label: 'Contact', number: '06' },
];

interface SideNavProps {
  activeSection: string;
  desktopProgressRef: RefObject<HTMLDivElement | null>;
  mobileProgressRef: RefObject<HTMLDivElement | null>;
  onNavigate: (sectionId: string) => void;
  visible: boolean;
}

function SideNavComponent({
  activeSection,
  desktopProgressRef,
  mobileProgressRef,
  onNavigate,
  visible,
}: SideNavProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const handleLinkClick = (id: string) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <>
      {/* Desktop Fixed Vertical Left Navigation Rail */}
      <aside
        aria-label="Primary Navigation"
        className={`fixed left-0 top-0 bottom-0 z-40 hidden md:flex w-20 lg:w-24 flex-col justify-between bg-[#080808] border-r border-white/[0.07] transition-opacity duration-500 ${
          visible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Scroll progress hairline along right edge */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[-1px] top-0 bottom-0 w-[2px] bg-white/[0.04]"
        >
          <div
            ref={desktopProgressRef}
            className="w-full bg-[#FF5A1F] origin-top"
            style={{
              height: '100%',
              transform: 'scaleY(0.02)',
            }}
          />
        </div>

        {/* Top Brand Monogram & Static Availability */}
        <div className="flex flex-col items-center pt-7 gap-3">
          <button
            type="button"
            onClick={() => handleLinkClick('home')}
            data-cursor="TOP"
            aria-label="Hammad — Back to top"
            className="font-display text-2xl font-extrabold tracking-tight text-[#F5F5F5] hover:text-[#FF5A1F] transition-colors cursor-pointer"
          >
            {BRAND.monogram}
          </button>
          <div
            className="flex flex-col items-center gap-1.5"
            title={BRAND.availability}
          >
            <span className="h-1.5 w-1.5 bg-[#FF5A1F]" aria-hidden="true" />
            <span className="font-mono text-[9px] tracking-[0.22em] uppercase text-[#929292]">
              Open
            </span>
          </div>
        </div>

        {/* Center Vertical Navigation Items */}
        <nav className="flex flex-col items-center gap-1.5 px-2">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLinkClick(item.id)}
                data-cursor="GO"
                aria-current={isActive ? 'page' : undefined}
                className={`group relative flex w-full flex-col items-center justify-center py-2.5 transition-colors cursor-pointer ${
                  isActive ? 'text-[#F5F5F5]' : 'text-[#929292] hover:text-[#F5F5F5]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute left-0 top-1/2 -translate-y-1/2 h-4 w-[2px] transition-all duration-200 ${
                    isActive
                      ? 'bg-[#FF5A1F] opacity-100'
                      : 'bg-white/30 opacity-0 group-hover:opacity-60'
                  }`}
                />
                <span className="font-mono text-[9px] tabular-nums tracking-[0.14em] text-[#FF5A1F]/80 mb-0.5 opacity-80">
                  {item.number}
                </span>
                <span className="text-[10px] font-medium tracking-[0.18em] uppercase whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Bottom Clickable Social & Direct Contact Icons */}
        <div className="flex flex-col items-center pb-6 gap-2.5">
          <div className="h-5 w-[1px] bg-white/[0.1]" aria-hidden="true" />
          <div className="flex flex-col items-center gap-2 text-[#929292]">
            {BRAND.contact.socials.map((social) => (
              <a
                key={social.id}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${BRAND.name} on ${social.label}`}
                title={social.label}
                className="flex h-7 w-7 items-center justify-center hover:text-[#FF5A1F] transition-colors"
              >
                <SocialBrandIcon platform={social.id} className="h-3.5 w-3.5" />
              </a>
            ))}
            <a
              href={BRAND.contact.emailHref}
              aria-label={`Email ${BRAND.name}`}
              title={BRAND.contact.email}
              className="flex h-7 w-7 items-center justify-center text-[#F5F5F5] hover:text-[#FF5A1F] transition-colors"
            >
              <Mail className="h-3.5 w-3.5" />
            </a>
            <a
              href={BRAND.contact.phoneHref}
              aria-label={`Call ${BRAND.name}`}
              title={BRAND.contact.phone}
              className="flex h-7 w-7 items-center justify-center hover:text-[#FF5A1F] transition-colors"
            >
              <Phone className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </aside>

      {/* Mobile Compact Header Bar (<= 15% viewport height cap: 56px) */}
      <header
        className={`fixed top-0 left-0 right-0 z-40 flex md:hidden h-14 items-center justify-between gap-4 bg-[#080808] border-b border-white/[0.08] px-5 transition-opacity duration-500 ${
          visible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <button
          type="button"
          onClick={() => handleLinkClick('home')}
          className="font-display text-lg font-extrabold tracking-tight text-[#F5F5F5] whitespace-nowrap shrink-0 cursor-pointer"
        >
          HAMMAD
        </button>

        <div className="flex items-center gap-4 shrink-0">
          <button
            type="button"
            onClick={() => handleLinkClick('contact')}
            className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#FF5A1F] whitespace-nowrap shrink-0 py-2 cursor-pointer"
          >
            Hire Me
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="flex h-11 w-11 items-center justify-center border border-white/[0.12] text-[#F5F5F5] cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile bottom scroll hairline */}
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-0 right-0 h-[2px] bg-white/[0.05]"
        >
          <div
            ref={mobileProgressRef}
            className="h-full bg-[#FF5A1F] origin-left"
            style={{ transform: 'scaleX(0.02)' }}
          />
        </div>
      </header>

      {/* Mobile Fullscreen Navigation Drawer */}
      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#080808] px-6 py-6 md:hidden"
        >
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
            <span className="font-display text-lg font-extrabold tracking-tight text-[#F5F5F5]">
              HAMMAD
            </span>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
              className="flex h-11 w-11 items-center justify-center border border-white/[0.12] text-[#F5F5F5] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="my-auto flex flex-col divide-y divide-white/[0.08]">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleLinkClick(item.id)}
                  className="flex items-center justify-between py-4 text-left cursor-pointer"
                >
                  <div className="flex items-baseline gap-4">
                    <span className="font-mono text-xs tabular-nums text-[#FF5A1F]">
                      {item.number}
                    </span>
                    <span
                      className={`font-display text-2xl font-bold tracking-tight uppercase ${
                        isActive ? 'text-[#FF5A1F]' : 'text-[#F5F5F5]'
                      }`}
                    >
                      {item.label}
                    </span>
                  </div>
                  <ArrowUpRight className="h-5 w-5 text-[#929292]" />
                </button>
              );
            })}
          </nav>

          <div className="border-t border-white/[0.08] pt-5 space-y-4">
            <div className="flex items-center gap-2.5">
              {BRAND.contact.socials.map((social) => (
                <a
                  key={social.id}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${BRAND.name} on ${social.label}`}
                  className="flex h-11 w-11 items-center justify-center border border-white/[0.14] text-[#F5F5F5] hover:border-[#FF5A1F] hover:text-[#FF5A1F] transition-colors"
                >
                  <SocialBrandIcon platform={social.id} className="h-4 w-4" />
                </a>
              ))}
              <a
                href={BRAND.contact.emailHref}
                aria-label={`Email ${BRAND.name}`}
                className="flex h-11 w-11 items-center justify-center border border-white/[0.14] text-[#F5F5F5] hover:border-[#FF5A1F] hover:text-[#FF5A1F] transition-colors"
              >
                <Mail className="h-4 w-4" />
              </a>
              <a
                href={BRAND.contact.phoneHref}
                aria-label={`Call ${BRAND.name}`}
                className="flex h-11 w-11 items-center justify-center border border-white/[0.14] text-[#F5F5F5] hover:border-[#FF5A1F] hover:text-[#FF5A1F] transition-colors"
              >
                <Phone className="h-4 w-4" />
              </a>
            </div>
            <div className="flex items-center justify-between text-xs text-[#929292]">
              <span>{BRAND.availability}</span>
              <span>{BRAND.location}</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

const SideNav = memo(SideNavComponent);
export default SideNav;
