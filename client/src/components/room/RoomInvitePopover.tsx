import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { InviteDetails } from '../shared/InviteDetails';

interface RoomInvitePopoverProps {
  isOpen: boolean;
  onClose: () => void;
  roomName: string;
  inviteCode: string;
  inviteUrl: string;
  onCopied?: (type: 'code' | 'link') => void;
}

export const RoomInvitePopover: React.FC<RoomInvitePopoverProps> = ({
  isOpen,
  onClose,
  roomName,
  inviteCode,
  inviteUrl,
  onCopied,
}) => {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const handleMouseDown = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    document.addEventListener('mousedown', handleMouseDown);
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.removeEventListener('mousedown', handleMouseDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-label="Invite participants"
      className="fixed top-[68px] right-3 sm:right-5 z-50 w-[calc(100vw-24px)] max-w-[360px] bg-[#F8F7F2] border-2 border-[#15162B] rounded-[18px] shadow-[5px_5px_0px_#15162B] p-4 sm:p-5 animate-in fade-in zoom-in-95 duration-150"
    >
      <div className="flex items-center justify-between mb-3 pb-2.5 border-b border-[#DCDDE5]">
        <div>
          <h3 className="font-display font-bold text-base text-[#15162B]">
            Invite to room
          </h3>
          <p className="text-xs text-[#52566B]">Guests join free with no account</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close invite popover"
          className="w-8 h-8 rounded-lg border border-[#15162B] bg-white hover:bg-[#FFDAD5] flex items-center justify-center text-[#15162B] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <InviteDetails
        compact
        roomName={roomName}
        inviteCode={inviteCode}
        inviteUrl={inviteUrl}
        onCopied={onCopied}
      />
    </div>
  );
};
