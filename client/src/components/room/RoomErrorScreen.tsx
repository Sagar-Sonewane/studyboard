import React from 'react';
import { StickyMascot } from '../shared/StickyMascot';
import { PrimaryButton } from '../shared/PrimaryButton';
import { SecondaryButton } from '../shared/SecondaryButton';

export type RoomErrorType = 'expired' | 'ended' | 'invalid';

interface RoomErrorScreenProps {
  type: RoomErrorType;
  onCreateNewRoom?: () => void;
  onJoinAnother?: () => void;
  onBackHome: () => void;
}

export const RoomErrorScreen: React.FC<RoomErrorScreenProps> = ({
  type,
  onCreateNewRoom,
  onJoinAnother,
  onBackHome,
}) => {
  const copy = {
    expired: {
      heading: 'This study session has expired.',
      description: 'Everyone has left this room, and its invitation is no longer active.',
    },
    ended: {
      heading: 'The host ended this session.',
      description: 'This room is now closed.',
    },
    invalid: {
      heading: "We couldn't find this room.",
      description: 'Check the room code or ask the host for a new invitation.',
    },
  }[type];

  return (
    <div className="min-h-[100dvh] w-screen bg-[#F8F7F2] text-[#15162B] flex items-center justify-center p-4 font-sans">
      <div className="bg-white border-2 border-[#15162B] rounded-[22px] shadow-[5px_5px_0px_#15162B] p-7 sm:p-9 max-w-[460px] w-full text-center space-y-5">
        <StickyMascot size={56} className="mx-auto" />

        <div className="space-y-2">
          <h1 className="font-display font-bold text-2xl sm:text-[26px] text-[#15162B] leading-tight">
            {copy.heading}
          </h1>
          <p className="text-sm sm:text-base text-[#52566B] leading-relaxed">
            {copy.description}
          </p>
        </div>

        <div className="flex flex-col gap-2.5 pt-2">
          {onCreateNewRoom && (
            <PrimaryButton className="w-full" onClick={onCreateNewRoom}>
              Create a new room
            </PrimaryButton>
          )}
          {onJoinAnother && type !== 'ended' && (
            <SecondaryButton className="w-full" onClick={onJoinAnother}>
              Join another room
            </SecondaryButton>
          )}
          <button
            type="button"
            onClick={onBackHome}
            className="min-h-[40px] text-sm font-display font-semibold text-[#52566B] hover:text-[#15162B] cursor-pointer"
          >
            Back to home
          </button>
        </div>
      </div>
    </div>
  );
};
