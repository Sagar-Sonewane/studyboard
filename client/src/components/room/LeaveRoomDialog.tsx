import React, { useState } from 'react';
import { LogOut, Loader2 } from 'lucide-react';
import { AppDialog } from '../shared/AppDialog';
import { SecondaryButton } from '../shared/SecondaryButton';

interface LeaveRoomDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmLeave: () => void;
  onEndRoomForEveryone?: () => Promise<void>;
  isHost: boolean;
  roomName: string;
}

export const LeaveRoomDialog: React.FC<LeaveRoomDialogProps> = ({
  isOpen,
  onClose,
  onConfirmLeave,
  onEndRoomForEveryone,
  isHost,
  roomName,
}) => {
  const [ending, setEnding] = useState(false);

  const handleEndRoom = async () => {
    if (!onEndRoomForEveryone || ending) return;
    setEnding(true);
    try {
      await onEndRoomForEveryone();
    } finally {
      setEnding(false);
    }
  };

  return (
    <AppDialog isOpen={isOpen} onClose={onClose} titleId="leave-room-title" maxWidthClass="max-w-[460px]">
      <div className="space-y-4 pr-6">
        <div className="w-11 h-11 rounded-xl bg-[#FFDAD5] border-2 border-[#15162B] flex items-center justify-center">
          <LogOut className="w-5 h-5 text-[#C42616]" aria-hidden="true" />
        </div>

        <div>
          <h2 id="leave-room-title" className="font-display font-bold text-2xl text-[#15162B]">
            {isHost ? 'Leave this study room?' : 'Leave this room?'}
          </h2>
          <p className="mt-1.5 text-sm text-[#52566B] leading-relaxed">
            {isHost
              ? `You're currently hosting "${roomName}". Leaving keeps the session open for reconnection; ending the room closes it immediately for everyone.`
              : 'You can rejoin while the session is active.'}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-end gap-2.5 pt-2">
          <SecondaryButton type="button" onClick={onClose} disabled={ending}>
            Stay in room
          </SecondaryButton>

          <button
            type="button"
            onClick={onConfirmLeave}
            disabled={ending}
            className="min-h-[46px] px-4 py-2.5 bg-white hover:bg-[#FFDAD5] text-[#C42616] font-display font-semibold text-sm rounded-[12px] border-2 border-[#C42616] cursor-pointer transition-colors disabled:opacity-50"
          >
            Leave room
          </button>

          {isHost && onEndRoomForEveryone && (
            <button
              type="button"
              onClick={handleEndRoom}
              disabled={ending}
              className="min-h-[46px] px-4 py-2.5 bg-[#FF5B4C] hover:bg-[#e5493b] text-white font-display font-semibold text-sm rounded-[12px] border-2 border-[#15162B] shadow-[3px_3px_0px_#15162B] inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all disabled:opacity-60"
            >
              {ending && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              <span>{ending ? 'Ending...' : 'End room for everyone'}</span>
            </button>
          )}
        </div>
      </div>
    </AppDialog>
  );
};
