import React from 'react';
import { ShieldCheck, Zap, UserCheck } from 'lucide-react';
import { SectionHeading } from '../shared/SectionHeading';
import { RevealAnimation } from '../shared/RevealAnimation';

export const SocialProof: React.FC = () => {
  const principles = [
    {
      icon: UserCheck,
      title: 'Zero guest friction',
      description:
        'Only the room creator signs in. Classmates and teammates join any shared link with just a display name.',
      bg: '#EAF0FF',
    },
    {
      icon: Zap,
      title: 'Built for real-time clarity',
      description:
        'Powered by CRDT whiteboard sync and low-latency WebRTC voice so diagrams and speech stay aligned.',
      bg: '#CFF5E5',
    },
    {
      icon: ShieldCheck,
      title: 'Host-controlled canvas',
      description:
        'Keep study sessions organized with per-guest draw permissions and non-destructive private board copies.',
      bg: '#FFF4AD',
    },
  ];

  return (
    <section className="py-20 sm:py-24 bg-[#F8F7F2] border-b-2 border-[#15162B]">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 md:px-10">
        <SectionHeading
          title="Built for the way people learn together."
          description="StudyBoard was designed to replace scattered video calls, screen-shares, and static whiteboards with one calm, shared notebook in the browser."
        />

        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          {principles.map((item, idx) => {
            const Icon = item.icon;
            return (
              <RevealAnimation key={item.title} delay={idx * 70}>
                <div className="h-full bg-white border-2 border-[#15162B] rounded-[20px] p-6 shadow-[4px_4px_0px_#15162B]">
                  <div
                    className="w-11 h-11 rounded-xl border-2 border-[#15162B] flex items-center justify-center mb-4"
                    style={{ backgroundColor: item.bg }}
                  >
                    <Icon className="w-5 h-5 text-[#15162B]" aria-hidden="true" />
                  </div>
                  <h3 className="font-display font-bold text-xl text-[#15162B] mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm sm:text-[15px] text-[#52566B] leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </RevealAnimation>
            );
          })}
        </div>
      </div>
    </section>
  );
};
