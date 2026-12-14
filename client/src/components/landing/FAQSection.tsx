import React, { useState } from 'react';
import { Plus, Minus } from 'lucide-react';
import { FAQS } from '../../data/faqs';
import { SectionHeading } from '../shared/SectionHeading';
import { trackEvent } from '../../utils/analytics';

export const FAQSection: React.FC = () => {
  const [openId, setOpenId] = useState<string | null>(FAQS[0]?.id ?? null);

  const toggle = (id: string) => {
    setOpenId((prev) => {
      const next = prev === id ? null : id;
      if (next) {
        trackEvent('faq_opened', { id });
      }
      return next;
    });
  };

  return (
    <section
      id="faq"
      className="py-20 sm:py-24 md:py-28 bg-[#F8F7F2] border-b-2 border-[#15162B] scroll-mt-[72px]"
    >
      <div className="max-w-[900px] mx-auto px-4 sm:px-6 md:px-10">
        <SectionHeading title="Questions before you get started?" />

        <div className="mt-10 sm:mt-12 space-y-3">
          {FAQS.map((faq) => {
            const isOpen = openId === faq.id;
            const panelId = `faq-panel-${faq.id}`;
            const buttonId = `faq-btn-${faq.id}`;

            return (
              <div
                key={faq.id}
                className="bg-white border-2 border-[#15162B] rounded-2xl shadow-[3px_3px_0px_#15162B] overflow-hidden"
              >
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggle(faq.id)}
                    className="w-full min-h-[56px] px-5 sm:px-6 py-4 text-left flex items-center justify-between gap-4 font-display font-semibold text-base sm:text-lg text-[#15162B] hover:bg-[#F8F7F2]/60 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3655FF]"
                  >
                    <span>{faq.question}</span>
                    <span className="w-7 h-7 rounded-lg border-[1.5px] border-[#15162B] bg-[#F8F7F2] flex items-center justify-center shrink-0">
                      {isOpen ? (
                        <Minus className="w-4 h-4 text-[#3655FF]" aria-hidden="true" />
                      ) : (
                        <Plus className="w-4 h-4 text-[#15162B]" aria-hidden="true" />
                      )}
                    </span>
                  </button>
                </h3>

                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  hidden={!isOpen}
                  className="px-5 sm:px-6 pb-5 pt-1 text-sm sm:text-base text-[#52566B] leading-relaxed border-t border-[#DCDDE5]"
                >
                  {faq.answer}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
