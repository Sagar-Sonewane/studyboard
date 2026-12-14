import React from 'react';
import { Copy, Check, Share2 } from 'lucide-react';
import { useClipboard } from '../../hooks/useClipboard';

interface InviteDetailsProps {
  roomName?: string;
  inviteCode: string;
  inviteUrl: string;
  onCopied?: (type: 'code' | 'link') => void;
  compact?: boolean;
}

export const InviteDetails: React.FC<InviteDetailsProps> = ({
  roomName,
  inviteCode,
  inviteUrl,
  onCopied,
  compact = false,
}) => {
  const { copiedKey, copyError, copy } = useClipboard(2000);

  const handleCopyCode = async () => {
    const ok = await copy(inviteCode, 'code');
    if (ok) onCopied?.('code');
  };

  const handleCopyLink = async () => {
    const ok = await copy(inviteUrl, 'link');
    if (ok) onCopied?.('link');
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: roomName ? `Join ${roomName} on StudyBoard` : 'Join my StudyBoard room',
          text: `Join my StudyBoard room with code: ${inviteCode}`,
          url: inviteUrl,
        });
      } catch {
        // User cancelled share sheet
      }
    } else {
      await handleCopyLink();
    }
  };

  return (
    <div className={compact ? 'space-y-3' : 'space-y-4'}>
      {roomName && (
        <div>
          <div className="text-xs font-medium text-[#52566B]">Room name</div>
          <div className="text-base font-display font-bold text-[#15162B] truncate mt-0.5">
            {roomName}
          </div>
        </div>
      )}

      {/* Room Code */}
      <div>
        <div className="text-xs font-medium text-[#52566B] mb-1.5">Room code</div>
        <div className="flex items-center justify-between gap-2 bg-white px-3.5 py-2.5 border-[1.5px] border-[#15162B] rounded-[12px]">
          <span className="font-mono font-bold text-sm text-[#3655FF] tracking-wide select-all">
            {inviteCode}
          </span>
          <button
            type="button"
            onClick={handleCopyCode}
            className="min-h-[32px] px-2.5 py-1 text-xs font-display font-semibold bg-[#F8F7F2] hover:bg-[#EAF0FF] text-[#15162B] rounded-lg border border-[#15162B] inline-flex items-center gap-1.5 cursor-pointer transition-colors shrink-0"
          >
            {copiedKey === 'code' ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#00AA72]" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Invitation Link */}
      <div>
        <div className="text-xs font-medium text-[#52566B] mb-1.5">Invitation link</div>
        <div className="flex items-center gap-2 bg-white px-3.5 py-2.5 border-[1.5px] border-[#15162B] rounded-[12px]">
          <span className="text-xs font-mono text-[#15162B] truncate flex-1 select-all">
            {inviteUrl}
          </span>
          <button
            type="button"
            onClick={handleCopyLink}
            className="min-h-[32px] px-3 py-1 text-xs font-display font-semibold bg-[#FFDB35] hover:bg-[#FFC414] text-[#15162B] rounded-lg border border-[#15162B] inline-flex items-center gap-1.5 cursor-pointer transition-colors shrink-0"
          >
            {copiedKey === 'link' ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#00875A]" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Copy link</span>
              </>
            )}
          </button>
        </div>
      </div>

      {copyError && (
        <p className="text-xs text-[#C42616] font-medium">{copyError}</p>
      )}

      {typeof navigator !== 'undefined' && typeof navigator.share === 'function' && (
        <button
          type="button"
          onClick={handleNativeShare}
          className="w-full min-h-[40px] px-3.5 py-2 bg-white hover:bg-[#EAF0FF] text-[#15162B] font-display font-semibold text-xs rounded-[10px] border-[1.5px] border-[#15162B] inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
        >
          <Share2 className="w-3.5 h-3.5 text-[#3655FF]" aria-hidden="true" />
          <span>Share invite</span>
        </button>
      )}
    </div>
  );
};
