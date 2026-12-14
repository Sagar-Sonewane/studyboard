import React from 'react';
import { PenTool, UploadCloud, UserPlus, X } from 'lucide-react';
import { StickyMascot } from '../shared/StickyMascot';

interface EmptyBoardWelcomeProps {
  canDraw: boolean;
  onStartDrawing: () => void;
  onUploadPdf: () => void;
  onInviteFriends: () => void;
  onDismiss: () => void;
}

export const EmptyBoardWelcome: React.FC<EmptyBoardWelcomeProps> = ({
  canDraw,
  onStartDrawing,
  onUploadPdf,
  onInviteFriends,
  onDismiss,
}) => {
  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center p-4">
      <div className="pointer-events-auto relative bg-[#F8F7F2]/95 backdrop-blur-xs border-2 border-[#15162B] rounded-[22px] shadow-[5px_5px_0px_#15162B] p-6 max-w-md w-full text-center animate-in fade-in zoom-in-95 duration-200">
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss welcome card"
          className="absolute top-3.5 right-3.5 w-8 h-8 rounded-lg border border-[#15162B] bg-white hover:bg-[#FFDAD5] flex items-center justify-center text-[#15162B] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <StickyMascot size={48} mood="idle" className="mx-auto mb-3" />

        <h2 className="font-display font-bold text-xl sm:text-2xl text-[#15162B]">
          Welcome to your board!
        </h2>
        <p className="mt-1.5 text-sm text-[#52566B]">
          Start sketching, upload your notes or invite your friends.
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          {canDraw && (
            <>
              <button
                type="button"
                onClick={onStartDrawing}
                className="min-h-[40px] px-3.5 py-2 bg-[#3655FF] hover:bg-[#2444EE] text-white font-display font-semibold text-xs rounded-[10px] border-2 border-[#15162B] shadow-[2px_2px_0px_#15162B] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <PenTool className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Start drawing</span>
              </button>
              <button
                type="button"
                onClick={onUploadPdf}
                className="min-h-[40px] px-3.5 py-2 bg-white hover:bg-[#EAF0FF] text-[#15162B] font-display font-semibold text-xs rounded-[10px] border-2 border-[#15162B] shadow-[2px_2px_0px_#15162B] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <UploadCloud className="w-3.5 h-3.5 text-[#3655FF]" aria-hidden="true" />
                <span>Upload PDF</span>
              </button>
            </>
          )}
          <button
            type="button"
            onClick={onInviteFriends}
            className="min-h-[40px] px-3.5 py-2 bg-[#FFF4AD] hover:bg-[#FFDB35] text-[#15162B] font-display font-semibold text-xs rounded-[10px] border-2 border-[#15162B] shadow-[2px_2px_0px_#15162B] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Invite friends</span>
          </button>
        </div>
      </div>
    </div>
  );
};
