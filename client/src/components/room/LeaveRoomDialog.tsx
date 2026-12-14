import React from 'react';
import { LogOut } from 'lucide-react';
import { AppDialog } from '../shared/AppDialog';
import { SecondaryButton } from '../shared/SecondaryButton';

interface LeaveRoomDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmLeave: () => void;
  isHost: boolean;
  roomName: string;
}

export const LeaveRoomDialog: React.FC<LeaveRoomDialogProps> = ({
  isOpen,
  onClose,
  onConfirmLeave,
  isHost,
  roomName,
}) => {
  return (
    <AppDialog isOpen={isOpen} onClose={onClose} titleId="leave-room-title" maxWidthClass="max-w-[440px]">
      <div className="space-y-4 pr-6">
        <div className="w-11 h-11 rounded-xl bg-[#FFDAD5] border-2 border-[#15162B] flex items-center justify-center">
          <LogOut className="w-5 h-5 text-[#C42616]" aria-hidden="true" />
        </div>

        <div>
          <h2 id="leave-room-title" className="font-display font-bold text-2xl text-[#15162B]">
            Leave this room?
          </h2>
          <p className="mt-1.5 text-sm text-[#52566B] leading-relaxed">
            {isHost
              ? `You're hosting "${roomName}". Leaving disconnects your voice and whiteboard session; remaining participants can still view the active room.`
              : `You'll disconnect from voice and the shared board in "${roomName}". You can rejoin anytime using the room link.`}
          </p>
        </div>

        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 pt-2">
          <SecondaryButton type="button" onClick={onClose}>
            Stay in room
          </SecondaryButton>
          <button
            type="button"
            onClick={onConfirmLeave}
            className="min-h-[48px] px-5 py-3 bg-[#FF5B4C] hover:bg-[#e5493b] text-white font-display font-semibold text-sm rounded-[12px] border-2 border-[#15162B] shadow-[3px_3px_0px_#15162B] active:translate-x-[1px] active:translate-y-[1px] cursor-pointer transition-all"
          >
            Leave room
          </button>
        </div>
      </div>
    </AppDialog>
  );
};
