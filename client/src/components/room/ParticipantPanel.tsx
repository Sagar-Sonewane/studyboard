import React from 'react';
import {
  X,
  Crown,
  Mic,
  MicOff,
  Volume2,
  PenTool,
  Lock,
  UserPlus,
  Hand,
  CheckCircle,
  XCircle,
  RefreshCw,
} from 'lucide-react';
import { ParticipantState, DrawPermissionRequest } from '../../hooks/use-room-presence';

interface ParticipantPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenInvite: () => void;
  participants: ParticipantState[];
  hasLoadedRoster: boolean;
  isPresenceConnected: boolean;
  onRetryPresence: () => void;
  currentParticipantId: string;
  isHost: boolean;
  isMuted: boolean;
  isSpeaking: boolean;
  speakingIdentities: Set<string>;
  mutedIdentities: Set<string>;
  pendingDrawRequests?: DrawPermissionRequest[];
  onApproveDrawRequest?: (participantId: string) => void;
  onDeclineDrawRequest?: (participantId: string) => void;
  onGrantDrawPermission: (participantId: string) => void;
  onRevokeDrawPermission: (participantId: string) => void;
}

export const ParticipantPanel: React.FC<ParticipantPanelProps> = ({
  isOpen,
  onClose,
  onOpenInvite,
  participants,
  hasLoadedRoster,
  isPresenceConnected,
  onRetryPresence,
  currentParticipantId,
  isHost,
  isMuted,
  isSpeaking,
  speakingIdentities,
  mutedIdentities,
  pendingDrawRequests = [],
  onApproveDrawRequest,
  onDeclineDrawRequest,
  onGrantDrawPermission,
  onRevokeDrawPermission,
}) => {
  if (!isOpen) return null;

  const isParticipantSpeaking = (p: ParticipantState) => {
    if (p.participantId === currentParticipantId) {
      return isSpeaking || p.speaking || speakingIdentities.has(p.participantId);
    }
    return (
      p.speaking ||
      speakingIdentities.has(p.participantId) ||
      (p.userId ? speakingIdentities.has(p.userId) : false)
    );
  };

  const isParticipantMuted = (p: ParticipantState) => {
    if (p.participantId === currentParticipantId) {
      return isMuted;
    }
    return (
      p.muted ||
      mutedIdentities.has(p.participantId) ||
      (p.userId ? mutedIdentities.has(p.userId) : false)
    );
  };

  return (
    <aside
      aria-label="Participants panel"
      className="fixed md:absolute top-[60px] md:top-3 right-0 md:right-3 bottom-0 md:bottom-3 w-full sm:w-[320px] md:w-[330px] z-40 bg-[#F8F7F2] border-t-2 md:border-2 border-[#15162B] md:rounded-[18px] md:shadow-[4px_4px_0px_#15162B] flex flex-col overflow-hidden animate-in fade-in slide-in-from-right-4 duration-200"
    >
      {/* Panel Header */}
      <div className="px-4 py-3.5 border-b border-[#DCDDE5] bg-white flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2">
          <h2 className="font-display font-bold text-base text-[#15162B]">Participants</h2>
          <span className="px-2 py-0.5 rounded-full bg-[#EAF0FF] border border-[#15162B]/20 text-xs font-mono font-bold text-[#3655FF]">
            {hasLoadedRoster ? participants.length : '—'}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenInvite}
            className="min-h-[34px] px-2.5 py-1 bg-[#3655FF] hover:bg-[#2444EE] text-white rounded-lg border border-[#15162B] text-xs font-display font-semibold inline-flex items-center gap-1 cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Invite</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close participants panel"
            className="w-8 h-8 rounded-lg border border-[#15162B] bg-white hover:bg-[#FFDAD5] flex items-center justify-center text-[#15162B] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Pending Draw Requests Section (Host Only) */}
      {isHost && pendingDrawRequests.length > 0 && (
        <div className="p-3 border-b border-[#DCDDE5] bg-[#FFF4AD]/60 space-y-2 shrink-0">
          <div className="flex items-center gap-1.5 text-xs font-display font-bold text-[#15162B]">
            <Hand className="w-3.5 h-3.5 text-[#3655FF]" aria-hidden="true" />
            <span>Pending requests ({pendingDrawRequests.length})</span>
          </div>
          {pendingDrawRequests.map((req) => (
            <div
              key={req.participantId}
              className="bg-white border border-[#15162B] rounded-xl p-2.5 flex items-center justify-between gap-2"
            >
              <span className="text-xs font-display font-semibold text-[#15162B] truncate">
                {req.displayName}
              </span>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => onApproveDrawRequest?.(req.participantId)}
                  className="px-2 py-1 bg-[#3655FF] hover:bg-[#2444EE] text-white rounded-lg text-[11px] font-display font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <CheckCircle className="w-3 h-3" aria-hidden="true" />
                  <span>Allow</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDeclineDrawRequest?.(req.participantId)}
                  className="px-2 py-1 bg-white hover:bg-[#FFDAD5] text-[#15162B] border border-[#DCDDE5] rounded-lg text-[11px] font-display font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <XCircle className="w-3 h-3" aria-hidden="true" />
                  <span>Decline</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Scrollable Participant List / Unavailable State */}
      <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
        {!hasLoadedRoster && !isPresenceConnected ? (
          <div className="bg-white border border-[#DCDDE5] rounded-2xl p-5 text-center space-y-3 mt-4">
            <p className="text-sm font-display font-semibold text-[#15162B]">
              Participant information unavailable
            </p>
            <p className="text-xs text-[#52566B]">
              Waiting for the room presence connection to sync.
            </p>
            <button
              type="button"
              onClick={onRetryPresence}
              className="px-3.5 py-2 bg-[#3655FF] hover:bg-[#2444EE] text-white rounded-xl border border-[#15162B] text-xs font-display font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Retry</span>
            </button>
          </div>
        ) : !hasLoadedRoster ? (
          <div className="p-6 text-center text-xs font-display text-[#52566B]">
            Loading participants...
          </div>
        ) : (
          participants.map((p) => {
            const isSelf = p.participantId === currentParticipantId;
            const speaking = isParticipantSpeaking(p);
            const muted = isParticipantMuted(p);

            return (
              <div
                key={p.participantId}
                className={`px-3 py-2.5 rounded-xl border transition-colors flex items-center justify-between gap-2 ${
                  speaking
                    ? 'bg-[#CFF5E5]/45 border-[#00AA72]'
                    : isSelf
                    ? 'bg-white border-[#15162B]/25'
                    : 'bg-white/80 border-[#DCDDE5]'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    style={{ backgroundColor: p.color || '#3655FF' }}
                    className={`w-8 h-8 rounded-full text-white border-[1.5px] border-[#15162B] flex items-center justify-center text-xs font-display font-bold shrink-0 ${
                      speaking ? 'ring-2 ring-[#00AA72] ring-offset-1' : ''
                    }`}
                  >
                    {p.displayName.slice(0, 2).toUpperCase()}
                  </div>

                  <div className="min-w-0">
                    <div className="text-sm font-display font-semibold text-[#15162B] truncate flex items-center gap-1.5">
                      <span className="truncate">{p.displayName}</span>
                      {isSelf && (
                        <span className="text-[11px] font-normal text-[#52566B] shrink-0">(you)</span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] text-[#52566B]">
                      {p.isHost ? (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 bg-[#FFF4AD] text-[#15162B] border border-[#15162B]/30 rounded font-medium">
                          <Crown className="w-2.5 h-2.5" aria-hidden="true" />
                          Host
                        </span>
                      ) : (
                        <span>{p.guestName ? 'Guest' : 'Member'}</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right Controls: Draw permission & Mic status */}
                <div className="flex items-center gap-1.5 shrink-0">
                  {!p.isHost && (
                    <button
                      type="button"
                      disabled={!isHost}
                      onClick={() => {
                        if (!isHost) return;
                        if (p.canDraw) {
                          onRevokeDrawPermission(p.participantId);
                        } else {
                          onGrantDrawPermission(p.participantId);
                        }
                      }}
                      title={
                        p.canDraw
                          ? isHost
                            ? 'Can draw (click to revoke)'
                            : 'Can draw'
                          : isHost
                          ? 'View only (click to allow drawing)'
                          : 'View only'
                      }
                      className={`w-8 h-8 rounded-lg border flex items-center justify-center transition-colors ${
                        isHost ? 'cursor-pointer hover:bg-[#EAF0FF]' : 'cursor-default'
                      } ${
                        p.canDraw
                          ? 'bg-[#EAF0FF] border-[#3655FF] text-[#3655FF]'
                          : 'bg-[#F8F7F2] border-[#DCDDE5] text-[#52566B]'
                      }`}
                    >
                      {p.canDraw ? <PenTool className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                    </button>
                  )}

                  <div
                    className={`w-8 h-8 rounded-lg border flex items-center justify-center ${
                      muted
                        ? 'bg-[#FFDAD5] border-[#FF7464]/50 text-[#C42616]'
                        : speaking
                        ? 'bg-[#CFF5E5] border-[#00AA72] text-[#00875A]'
                        : 'bg-[#F8F7F2] border-[#DCDDE5] text-[#3655FF]'
                    }`}
                    title={muted ? 'Microphone muted' : speaking ? 'Speaking' : 'Microphone active'}
                  >
                    {muted ? (
                      <MicOff className="w-3.5 h-3.5" />
                    ) : speaking ? (
                      <Volume2 className="w-3.5 h-3.5" />
                    ) : (
                      <Mic className="w-3.5 h-3.5" />
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
};
