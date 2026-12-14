import React from 'react';
import { Check, Shield } from 'lucide-react';
import { PLAN_LIMITS } from '../../config/landing';
import { SectionHeading } from '../shared/SectionHeading';
import { PrimaryButton } from '../shared/PrimaryButton';
import { HandDrawnUnderline } from '../shared/HandDrawnUnderline';
import { trackEvent } from '../../utils/analytics';

interface PricingSectionProps {
  onStartRoom: () => void;
}

export const PricingSection: React.FC<PricingSectionProps> = ({ onStartRoom }) => {
  const plans = [PLAN_LIMITS.free, PLAN_LIMITS.dayPass, PLAN_LIMITS.monthly];

  return (
    <section
      id="pricing"
      className="py-20 sm:py-24 md:py-28 bg-white border-b-2 border-[#15162B] scroll-mt-[72px]"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 md:px-10">
        <SectionHeading
          title={
            <>
              Start free.{' '}
              <HandDrawnUnderline color="#FFDB35">
                Bring your whole group.
              </HandDrawnUnderline>
            </>
          }
          description="Guests always join for free. Only the room creator needs an account — participants jump right in with a link or code."
        />

        <div className="mt-12 sm:mt-14 grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-7 items-stretch">
          {plans.map((plan) => {
            const isFree = plan.id === 'free';

            return (
              <div
                key={plan.id}
                className={`relative bg-white border-2 border-[#15162B] rounded-[22px] flex flex-col justify-between transition-all duration-200 ${
                  isFree
                    ? 'shadow-[6px_6px_0px_#15162B] ring-2 ring-[#3655FF]/20'
                    : 'shadow-[4px_4px_0px_#15162B]'
                }`}
              >
                {isFree && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-[#3655FF] text-white font-mono text-[11px] font-bold uppercase tracking-wider px-3.5 py-1 rounded-full border-2 border-[#15162B] shadow-[2px_2px_0px_#15162B] whitespace-nowrap">
                    Available now
                  </div>
                )}

                {!isFree && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-[#FFF4AD] text-[#15162B] font-mono text-[11px] font-bold uppercase tracking-wider px-3.5 py-1 rounded-full border-2 border-[#15162B] shadow-[2px_2px_0px_#15162B] whitespace-nowrap">
                    Coming soon
                  </div>
                )}

                <div className="p-6 sm:p-7 pb-5">
                  <div className="font-mono text-xs font-bold uppercase tracking-wider text-[#52566B] mb-2">
                    {plan.name}
                  </div>

                  <div className="flex items-baseline gap-1.5 mb-3">
                    <span className="font-display font-bold text-4xl sm:text-5xl text-[#15162B]">
                      {plan.price}
                    </span>
                    <span className="text-sm font-medium text-[#52566B]">{plan.cadence}</span>
                  </div>

                  <h3 className="font-display font-bold text-lg text-[#15162B] mb-2">
                    {plan.headline}
                  </h3>

                  <p className="text-sm text-[#52566B] leading-relaxed">{plan.description}</p>
                </div>

                <div className="px-6 sm:px-7" aria-hidden="true">
                  <div className="border-b-2 border-dashed border-[#DCDDE5]" />
                </div>

                <div className="p-6 sm:p-7 pt-5 flex flex-col justify-between flex-1 space-y-6">
                  <ul className="space-y-3" role="list">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-[#15162B]">
                        <span className="w-5 h-5 rounded-full bg-[#EAF0FF] border border-[#3655FF] flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="w-3 h-3 text-[#3655FF]" strokeWidth={3} aria-hidden="true" />
                        </span>
                        <span className="leading-snug">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <div>
                    {plan.buttonActive ? (
                      <PrimaryButton
                        size="md"
                        className="w-full"
                        onClick={() => {
                          trackEvent('pricing_cta_clicked', { plan: plan.id });
                          onStartRoom();
                        }}
                      >
                        {plan.buttonText}
                      </PrimaryButton>
                    ) : (
                      <button
                        type="button"
                        disabled
                        aria-disabled="true"
                        className="w-full min-h-[48px] px-4 py-3 bg-[#F8F7F2] text-[#52566B] font-display font-semibold text-sm rounded-[12px] border-2 border-[#DCDDE5] cursor-not-allowed"
                      >
                        {plan.buttonText}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Creator vs Guest clarity note */}
        <div className="mt-10 max-w-3xl mx-auto bg-[#F8F7F2] border-2 border-[#15162B] rounded-2xl p-5 shadow-[3px_3px_0px_#15162B] flex items-start sm:items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#FFF4AD] border-2 border-[#15162B] flex items-center justify-center shrink-0">
            <Shield className="w-5 h-5 text-[#15162B]" aria-hidden="true" />
          </div>
          <p className="text-sm text-[#52566B] leading-relaxed">
            <strong className="text-[#15162B] font-display">Room creators vs. guests:</strong> Only
            the host signs in to create and manage a room. Guests join free via invite link or code
            with zero account setup.
          </p>
        </div>
      </div>
    </section>
  );
};
