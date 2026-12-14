import React, { useState } from 'react';
import { Shield, FileText, HelpCircle, X } from 'lucide-react';
import { FEEDBACK_URL } from '../../config/landing';
import { BrandLogo } from '../shared/BrandLogo';

interface LandingFooterProps {
  onStartRoom: () => void;
  onJoinCode: () => void;
}

export const LandingFooter: React.FC<LandingFooterProps> = ({
  onStartRoom,
  onJoinCode,
}) => {
  const [activeModal, setActiveModal] = useState<'privacy' | 'terms' | 'contact' | null>(null);

  return (
    <>
      <footer className="border-t-2 border-[#15162B] bg-[#F8F7F2] py-14 md:py-16">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 md:px-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-10 border-b border-[#DCDDE5]">
            {/* Brand Column */}
            <div className="lg:col-span-4 space-y-3">
              <a
                href="/"
                aria-label="StudyBoard home"
                className="inline-flex items-center min-h-[44px] py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3655FF] rounded-lg"
              >
                <BrandLogo variant="full" surface="light" height={36} label="" />
              </a>
              <p className="text-sm text-[#52566B] leading-relaxed max-w-xs">
                Collaborative online whiteboard with built-in voice chat and PDF markup. Built for students, teachers, and teams.
              </p>
              <div className="pt-1">
                <a
                  href="https://github.com/Sagar-Sonewane/studyboard"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-mono font-bold text-[#3655FF] hover:underline"
                >
                  GitHub Repository ↗
                </a>
              </div>
            </div>

            {/* COLUMN 01 — Product */}
            <div className="lg:col-span-2 space-y-2.5 text-sm">
              <h3 className="font-display font-bold text-[#15162B]">Product</h3>
              <ul className="space-y-2 text-[#52566B]">
                <li><a href="#features" className="hover:text-[#15162B]">Features</a></li>
                <li><a href="#how-it-works" className="hover:text-[#15162B]">How it works</a></li>
                <li><a href="#pricing" className="hover:text-[#15162B]">Pricing</a></li>
                <li>
                  <button type="button" onClick={onStartRoom} className="hover:text-[#15162B] cursor-pointer">
                    Create room
                  </button>
                </li>
                <li>
                  <button type="button" onClick={onJoinCode} className="hover:text-[#15162B] cursor-pointer">
                    Join room
                  </button>
                </li>
              </ul>
            </div>

            {/* COLUMN 02 — Resources */}
            <div className="lg:col-span-2 space-y-2.5 text-sm">
              <h3 className="font-display font-bold text-[#15162B]">Resources</h3>
              <ul className="space-y-2 text-[#52566B]">
                <li><a href="#how-it-works" className="hover:text-[#15162B]">Getting started</a></li>
                <li><a href="#faq" className="hover:text-[#15162B]">FAQs</a></li>
                <li><a href={FEEDBACK_URL} className="hover:text-[#15162B]">Feedback</a></li>
              </ul>
            </div>

            {/* COLUMN 03 — Company */}
            <div className="lg:col-span-2 space-y-2.5 text-sm">
              <h3 className="font-display font-bold text-[#15162B]">Project</h3>
              <ul className="space-y-2 text-[#52566B]">
                <li>
                  <button type="button" onClick={() => setActiveModal('contact')} className="hover:text-[#15162B] cursor-pointer">
                    Contact
                  </button>
                </li>
                <li>
                  <a
                    href="https://github.com/Sagar-Sonewane/studyboard"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#15162B]"
                  >
                    GitHub
                  </a>
                </li>
              </ul>
            </div>

            {/* COLUMN 04 — Legal */}
            <div className="lg:col-span-2 space-y-2.5 text-sm">
              <h3 className="font-display font-bold text-[#15162B]">Legal</h3>
              <ul className="space-y-2 text-[#52566B]">
                <li>
                  <button type="button" onClick={() => setActiveModal('privacy')} className="hover:text-[#15162B] cursor-pointer">
                    Privacy policy
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => setActiveModal('terms')} className="hover:text-[#15162B] cursor-pointer">
                    Terms of service
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#52566B]">
            <span>© {new Date().getFullYear()} StudyBoard. All rights reserved.</span>
            <span>MIT Licensed Open Source</span>
          </div>
        </div>
      </footer>

      {/* Branded Legal & Contact Modal */}
      {activeModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-[#F8F7F2] border-2 border-[#15162B] shadow-[6px_6px_0px_#15162B] rounded-2xl max-w-lg w-full p-6 sm:p-8">
            <div className="flex items-center justify-between pb-3 border-b border-[#DCDDE5] mb-4">
              <div className="flex items-center gap-2">
                {activeModal === 'privacy' && <Shield className="w-5 h-5 text-[#3655FF]" />}
                {activeModal === 'terms' && <FileText className="w-5 h-5 text-[#3655FF]" />}
                {activeModal === 'contact' && <HelpCircle className="w-5 h-5 text-[#3655FF]" />}
                <h3 className="font-display font-bold text-xl text-[#15162B]">
                  {activeModal === 'privacy'
                    ? 'Privacy Policy'
                    : activeModal === 'terms'
                    ? 'Terms of Service'
                    : 'Contact'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                aria-label="Close modal"
                className="w-8 h-8 rounded-lg border-2 border-[#15162B] bg-white flex items-center justify-center text-[#15162B] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-sm text-[#52566B] leading-relaxed space-y-3">
              {activeModal === 'privacy' && (
                <>
                  <p>
                    Room hosts sign in via Supabase Authentication. Guests join rooms using a display name without creating an account.
                  </p>
                  <p>
                    Live voice audio is routed over encrypted WebRTC via LiveKit Cloud and is not recorded or stored by StudyBoard.
                  </p>
                </>
              )}
              {activeModal === 'terms' && (
                <>
                  <p>
                    StudyBoard is provided for collaborative learning, teaching, and team brainstorming. Free Tier rooms currently support up to 5 participants and 10MB file uploads.
                  </p>
                </>
              )}
              {activeModal === 'contact' && (
                <>
                  <p>
                    Have feedback or found a bug? Reach out via email or open an issue on GitHub.
                  </p>
                  <p className="font-mono text-xs text-[#3655FF]">
                    <a href={FEEDBACK_URL} className="underline">
                      Send feedback via email
                    </a>
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
