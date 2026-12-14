import React, { useState, useEffect, useRef } from 'react';
import { Menu, X, LogOut } from 'lucide-react';
import { LANDING_NAV_LINKS } from '../../data/landingContent';
import { PrimaryButton } from '../shared/PrimaryButton';
import { BrandLogo } from '../shared/BrandLogo';
import { trackEvent } from '../../utils/analytics';

interface LandingNavbarProps {
  onStartRoom: () => void;
  onJoinCode: () => void;
  onLogin: () => void;
  onSignOut?: () => void;
  user?: { email?: string; id?: string } | null;
  displayName?: string | null;
}

export const LandingNavbar: React.FC<LandingNavbarProps> = ({
  onStartRoom,
  onJoinCode,
  onLogin,
  onSignOut,
  user,
  displayName,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);

      const sectionIds = LANDING_NAV_LINKS.map((l) => l.href.replace('#', ''));
      let current = '';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 140 && rect.bottom >= 140) {
            current = `#${id}`;
            break;
          }
        }
      }
      setActiveSection(current);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    closeButtonRef.current?.focus();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const handleCreateClick = () => {
    trackEvent('hero_cta_clicked', { location: 'navbar' });
    onStartRoom();
  };

  const handleJoinClick = () => {
    trackEvent('join_room_clicked', { location: 'navbar' });
    onJoinCode();
  };

  return (
    <header
      className={`sticky top-0 z-40 bg-[#F8F7F2]/95 backdrop-blur-md border-b border-[#DCDDE5] transition-[height,box-shadow] duration-200 ${
        scrolled ? 'h-[64px] shadow-[0_2px_0_rgba(21,22,43,0.08)]' : 'h-[72px]'
      }`}
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 md:px-10 h-full flex items-center justify-between gap-4">
        {/* LEFT: StudyBoard Brand Logo & Wordmark */}
        <div className="flex items-center gap-5">
          <a
            href="/"
            aria-label="StudyBoard home"
            className="min-h-[44px] px-2 flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3655FF] rounded-lg"
          >
            <BrandLogo variant="full" surface="light" height={32} label="" className="sm:hidden" />
            <BrandLogo variant="full" surface="light" height={38} label="" className="hidden sm:block" />
          </a>

          <div className="hidden lg:block w-px h-6 bg-[#DCDDE5]" aria-hidden="true" />
        </div>

        {/* CENTER: Navigation Links */}
        <nav
          aria-label="Main Navigation"
          className="hidden lg:flex items-center gap-7 font-display font-medium text-[15px] text-[#15162B]"
        >
          {LANDING_NAV_LINKS.map((link) => {
            const isActive = activeSection === link.href;
            return (
              <a
                key={link.href}
                href={link.href}
                className={`relative py-1.5 px-1 transition-colors hover:text-[#3655FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3655FF] rounded ${
                  isActive ? 'text-[#3655FF] font-semibold' : ''
                }`}
              >
                {link.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-1 right-1 h-[2px] bg-[#3655FF] rounded-full"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* RIGHT: Join room + Create free room */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {user && (
            <div className="hidden sm:flex items-center gap-1.5 mr-1">
              <span className="hidden xl:inline-block text-xs font-mono text-[#52566B] max-w-[130px] truncate">
                {displayName || user.email}
              </span>
              {onSignOut && (
                <button
                  onClick={onSignOut}
                  className="min-h-[38px] min-w-[38px] p-2 rounded-[10px] border-2 border-[#15162B] bg-white hover:bg-[#FFDAD5] text-[#15162B] transition-colors flex items-center justify-center cursor-pointer"
                  title="Sign out"
                  aria-label="Sign out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              )}
            </div>
          )}

          {!user && (
            <button
              onClick={onLogin}
              className="hidden xl:inline-flex min-h-[38px] px-3 py-1.5 text-sm font-display font-medium text-[#52566B] hover:text-[#15162B] transition-colors cursor-pointer rounded-lg"
            >
              Sign in
            </button>
          )}

          <button
            onClick={handleJoinClick}
            className="hidden sm:inline-flex min-h-[40px] px-4 py-2 bg-white hover:bg-[#F8F7F2] text-[#15162B] font-display font-semibold text-sm rounded-[10px] border-2 border-[#15162B] shadow-[2px_2px_0px_#15162B] hover:translate-y-[-1px] active:translate-y-[1px] transition-all cursor-pointer items-center justify-center"
          >
            Join room
          </button>

          <PrimaryButton size="sm" onClick={handleCreateClick}>
            <span className="hidden sm:inline">Create free room</span>
            <span className="sm:hidden">Create room</span>
          </PrimaryButton>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden min-h-[42px] min-w-[42px] p-2 rounded-[10px] border-2 border-[#15162B] bg-white text-[#15162B] flex items-center justify-center cursor-pointer"
            aria-label="Open navigation menu"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Accessible Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
          className="lg:hidden fixed inset-x-0 top-[64px] bottom-0 z-50 bg-[#F8F7F2] border-t-2 border-[#15162B] p-6 flex flex-col justify-between overflow-y-auto"
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between pb-3 border-b border-[#DCDDE5]">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#52566B]">
                Navigation
              </span>
              <button
                ref={closeButtonRef}
                onClick={() => setMobileMenuOpen(false)}
                className="min-h-[40px] min-w-[40px] rounded-lg border-2 border-[#15162B] bg-white flex items-center justify-center text-[#15162B]"
                aria-label="Close navigation menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex flex-col pt-2 space-y-1">
              {LANDING_NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="min-h-[48px] px-3 flex items-center font-display font-semibold text-lg text-[#15162B] hover:bg-[#EAF0FF] hover:text-[#3655FF] rounded-xl transition-colors"
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </div>

          <div className="pt-6 border-t border-[#DCDDE5] space-y-3">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                handleJoinClick();
              }}
              className="w-full min-h-[48px] px-4 py-3 bg-white text-[#15162B] font-display font-semibold text-base rounded-[12px] border-2 border-[#15162B] shadow-[2px_2px_0px_#15162B] cursor-pointer"
            >
              Join room with code
            </button>

            <PrimaryButton
              size="md"
              className="w-full"
              onClick={() => {
                setMobileMenuOpen(false);
                handleCreateClick();
              }}
            >
              Create free room
            </PrimaryButton>

            {user ? (
              onSignOut && (
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onSignOut();
                  }}
                  className="w-full min-h-[44px] text-sm font-display font-medium text-[#52566B] hover:text-[#15162B] py-2"
                >
                  Sign out ({displayName || user.email})
                </button>
              )
            ) : (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onLogin();
                }}
                className="w-full min-h-[44px] text-sm font-display font-semibold text-[#3655FF] py-2"
              >
                Sign in to host rooms
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
