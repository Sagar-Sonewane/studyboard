import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { RoomDetails, JoinRoomResponse, fetchLiveKitToken } from '../../lib/api';
import { useRoomPresence } from '../../hooks/use-room-presence';
import { useLiveKitVoice } from '../../hooks/use-livekit-voice';
import { YjsSyncStatus } from '../../lib/yjs-sync';
import { useRoomTour } from '../../hooks/useRoomTour';
import { WhiteboardCanvas } from '../whiteboard/WhiteboardCanvas';
import { BrandLogo } from '../shared/BrandLogo';
import { ToastContainer, useToast } from '../shared/Toast';
import { RoomInvitePopover } from './RoomInvitePopover';
import { ParticipantPanel } from './ParticipantPanel';
import { VoiceDock } from './VoiceDock';
import { LeaveRoomDialog } from './LeaveRoomDialog';
import { WorkspaceTour } from './WorkspaceTour';
import {
  Crown,
  LogOut,
  Users,
  Hand,
  CheckCircle,
  XCircle,
  UserPlus,
  HelpCircle,
  RefreshCw,
} from 'lucide-react';

interface RoomViewProps {
  room: RoomDetails;
  session: JoinRoomResponse;
  onLeave: () => void;
}

export const RoomView: React.FC<RoomViewProps> = ({ room, session, onLeave }) => {
  const [participantPanelOpen, setParticipantPanelOpen] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [leaveDialogOpen, setLeaveDialogOpen] = useState(false);
  const [yjsStatus, setYjsStatus] = useState<YjsSyncStatus>('connecting');
  const [yjsSynced, setYjsSynced] = useState(false);
  const [yjsReconnect, setYjsReconnect] = useState<(() => void) | undefined>(undefined);
  const [tourPromptDismissed, setTourPromptDismissed] = useState(false);

  const { toasts, pushToast, dismissToast } = useToast();
  const tour = useRoomTour();

  const inviteUrl = `${window.location.origin}/room/${room.inviteCode}`;
  const participantName = session.user?.displayName || session.guest?.name || 'Participant';

  // 1. Realtime Room Presence (WebSocket sync & draw permissions)
  const {
    participants,
    isConnected: isWsConnected,
    myParticipantId,
    myColor,
    isMuted: isWsMuted,
    toggleMute: toggleWsMute,
    isSpeaking: isWsSpeaking,
    canDraw,
    pendingDrawRequests,
    drawRequestSent,
    drawRequestFeedback,
    requestDrawPermission,
    grantDrawPermission,
    denyDrawPermission,
    revokeDrawPermission,
  } = useRoomPresence({
    roomId: room.id,
    participantId: session.participantId,
    userId: session.user?.id,
    guestName: session.guest?.name,
    displayName: participantName,
    isHost: session.isHost,
  });

  // Dynamic LiveKit token state for fallback on-demand fetch
  const [activeVoiceToken, setActiveVoiceToken] = useState<string | undefined>(session.livekitToken);
  const [activeVoiceUrl, setActiveVoiceUrl] = useState<string | undefined>(session.livekitUrl);

  useEffect(() => {
    if (!activeVoiceToken && room.id) {
      fetchLiveKitToken(room.id, {
        participantId: session.participantId,
        displayName: participantName,
        token: localStorage.getItem('auth_token'),
      })
        .then((res) => {
          setActiveVoiceToken(res.token);
          setActiveVoiceUrl(res.serverUrl);
        })
        .catch(() => {
          // Handled gracefully in VoiceDock retry state
        });
    }
  }, [activeVoiceToken, room.id, session.participantId, participantName]);

  // 2. LiveKit Realtime Voice
  const {
    voiceStatus,
    isConnected: isVoiceConnected,
    isMuted: isLiveKitMuted,
    isSpeaking: isLiveKitSpeaking,
    isListenOnly,
    needsAudioClick,
    startAudioPlayback,
    speakingIdentities,
    mutedIdentities,
    toggleMute: toggleLiveKitMute,
    retryVoice,
  } = useLiveKitVoice({
    roomId: room.id,
    participantId: session.participantId,
    token: activeVoiceToken || session.livekitToken,
    serverUrl: activeVoiceUrl || session.livekitUrl,
    isConfigured: session.isLiveKitConfigured ?? true,
    autoJoin: true,
  });

  const currentMuted = isVoiceConnected ? isLiveKitMuted : isWsMuted;
  const handleToggleMute = useCallback(() => {
    toggleLiveKitMute();
    toggleWsMute();
  }, [toggleLiveKitMute, toggleWsMute]);

  const currentSpeaking = isLiveKitSpeaking || isWsSpeaking;

  const activeSpeakerName = useMemo(() => {
    for (const p of participants) {
      if (
        p.participantId !== myParticipantId &&
        (p.speaking || speakingIdentities.has(p.participantId))
      ) {
        return p.displayName;
      }
    }
    return null;
  }, [participants, myParticipantId, speakingIdentities]);

  const whiteboardUser = useMemo(
    () => ({
      id: session.user?.id || myParticipantId,
      displayName: participantName,
      color: myColor,
      isHost: session.isHost,
    }),
    [session.user?.id, myParticipantId, participantName, myColor, session.isHost]
  );

  const handleSyncStatusChange = useCallback(
    (status: YjsSyncStatus, isSynced: boolean, reconnectFn?: () => void) => {
      setYjsStatus(status);
      setYjsSynced(isSynced);
      setYjsReconnect(() => reconnectFn);
    },
    []
  );

  // Determine top-bar sync indicator
  const syncLabel =
    !isWsConnected || yjsStatus === 'disconnected' || yjsStatus === 'error'
      ? yjsStatus === 'connecting'
        ? 'Connecting'
        : 'Offline'
      : yjsStatus === 'reconnecting'
      ? 'Reconnecting'
      : !yjsSynced
      ? 'Synchronising'
      : 'Live';

  return (
    <div className="h-[100dvh] w-screen flex flex-col bg-[#F8F7F2] text-[#15162B] overflow-hidden select-none font-sans">
      {/* Compact Top Application Bar (60px) */}
      <header className="h-[60px] border-b-[1.5px] border-[#15162B] bg-white px-3 sm:px-5 flex items-center justify-between gap-3 shrink-0 z-30">
        {/* Left: Sticky Mascot, Wordmark, Room Name & Host Badge */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <a
            href="/"
            aria-label="StudyBoard home"
            title="StudyBoard home"
            className="flex items-center gap-2 min-h-[44px] px-1 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3655FF] rounded-lg"
          >
            <BrandLogo variant="icon" height={28} label="" />
            <span className="hidden lg:inline-block font-display font-bold text-lg text-[#15162B] tracking-tight">
              StudyBoard
            </span>
          </a>

          <div className="hidden lg:block w-px h-5 bg-[#DCDDE5]" aria-hidden="true" />

          <div className="flex items-center gap-2 min-w-0">
            <h1
              title={room.name}
              className="text-sm sm:text-base font-display font-bold text-[#15162B] truncate max-w-[120px] sm:max-w-[220px] md:max-w-[280px]"
            >
              {room.name}
            </h1>

            {session.isHost && (
              <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-display font-semibold bg-[#FFF4AD] text-[#15162B] border border-[#15162B] shrink-0">
                <Crown className="w-3 h-3 text-[#15162B]" aria-hidden="true" />
                Host
              </span>
            )}
          </div>
        </div>

        {/* Centre: Minimal Synchronisation Indicator */}
        <div className="hidden sm:flex items-center justify-center">
          <div
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-display font-medium border ${
              syncLabel === 'Live'
                ? 'bg-[#CFF5E5]/60 border-[#00AA72]/40 text-[#15162B]'
                : syncLabel === 'Offline'
                ? 'bg-[#FFDAD5] border-[#FF7464] text-[#C42616]'
                : 'bg-[#FFF4AD] border-[#FFC414] text-[#15162B]'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                syncLabel === 'Live'
                  ? 'bg-[#00AA72]'
                  : syncLabel === 'Offline'
                  ? 'bg-[#C42616]'
                  : 'bg-[#D47500] animate-pulse'
              }`}
              aria-hidden="true"
            />
            <span>{syncLabel}</span>
            {syncLabel === 'Offline' && yjsReconnect && (
              <button
                type="button"
                onClick={yjsReconnect}
                aria-label="Retry canvas connection"
                className="ml-1 p-0.5 rounded hover:bg-black/10 cursor-pointer"
                title="Retry sync"
              >
                <RefreshCw className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        {/* Right: Participant Avatars, Invite, Help/Tour, Leave */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Overlapping Participant Avatars & Count -> Toggles Collapsible Participant Panel */}
          <button
            data-tour="participants-toggle"
            type="button"
            onClick={() => setParticipantPanelOpen((o) => !o)}
            aria-expanded={participantPanelOpen}
            aria-label={`Toggle participants panel (${participants.length} in room)`}
            className={`min-h-[40px] px-2.5 py-1 rounded-xl border-[1.5px] flex items-center gap-2 transition-colors cursor-pointer ${
              participantPanelOpen
                ? 'bg-[#EAF0FF] border-[#3655FF]'
                : 'bg-white hover:bg-[#F8F7F2] border-[#15162B]'
            }`}
          >
            <div className="hidden md:flex items-center -space-x-1.5">
              {participants.slice(0, 3).map((p) => (
                <div
                  key={p.participantId}
                  style={{ backgroundColor: p.color || '#3655FF' }}
                  className="w-6 h-6 rounded-full border border-[#15162B] text-white text-[10px] font-display font-bold flex items-center justify-center"
                  title={p.displayName}
                >
                  {p.displayName.slice(0, 1).toUpperCase()}
                </div>
              ))}
            </div>
            <div className="flex items-center gap-1 text-xs font-mono font-bold text-[#15162B]">
              <Users className="w-3.5 h-3.5 text-[#3655FF] md:hidden" aria-hidden="true" />
              <span>{participants.length}</span>
            </div>
          </button>

          {/* Primary Blue Invite Button */}
          <button
            data-tour="invite-button"
            type="button"
            onClick={() => setInviteOpen((o) => !o)}
            className="min-h-[40px] px-3 sm:px-3.5 py-1.5 bg-[#3655FF] hover:bg-[#2444EE] text-white font-display font-semibold text-xs sm:text-sm rounded-[10px] border-[1.5px] border-[#15162B] shadow-[2px_2px_0px_#15162B] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <UserPlus className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Invite</span>
          </button>

          {/* Replay Tour / Help */}
          <button
            type="button"
            onClick={tour.startTour}
            aria-label="Replay workspace tour"
            title="Workspace tour"
            className="hidden sm:flex min-h-[40px] min-w-[40px] rounded-[10px] border-[1.5px] border-[#DCDDE5] hover:border-[#15162B] bg-white items-center justify-center text-[#52566B] hover:text-[#15162B] cursor-pointer transition-colors"
          >
            <HelpCircle className="w-4 h-4" />
          </button>

          {/* Restrained Leave Button */}
          <button
            type="button"
            onClick={() => setLeaveDialogOpen(true)}
            aria-label="Leave room"
            title="Leave room"
            className="min-h-[40px] px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm font-display font-semibold text-[#C42616] bg-white hover:bg-[#FFDAD5] rounded-[10px] border-[1.5px] border-[#15162B]/30 hover:border-[#C42616] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span className="hidden md:inline">Leave</span>
          </button>
        </div>
      </header>

      {/* Invite Popover */}
      <RoomInvitePopover
        isOpen={inviteOpen}
        onClose={() => setInviteOpen(false)}
        roomName={room.name}
        inviteCode={room.inviteCode}
        inviteUrl={inviteUrl}
        onCopied={(type) =>
          pushToast(
            type === 'code' ? 'Room code copied' : 'Invitation link copied',
            'success'
          )
        }
      />

      {/* Host Toast for Incoming Draw Requests */}
      {session.isHost && pendingDrawRequests.length > 0 && (
        <div className="fixed top-[72px] left-1/2 -translate-x-1/2 z-40 flex flex-col gap-2 max-w-sm w-[calc(100vw-24px)]">
          {pendingDrawRequests.map((req) => (
            <div
              key={req.participantId}
              className="bg-[#F8F7F2] border-2 border-[#15162B] shadow-[4px_4px_0px_#15162B] rounded-2xl p-3 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-[#FFF4AD] border border-[#15162B] flex items-center justify-center shrink-0">
                  <Hand className="w-4 h-4 text-[#15162B]" aria-hidden="true" />
                </div>
                <div className="truncate">
                  <div className="text-xs font-display font-bold text-[#15162B] truncate">
                    {req.displayName}
                  </div>
                  <div className="text-[11px] text-[#52566B]">requested to draw</div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => grantDrawPermission(req.participantId)}
                  className="px-2.5 py-1 bg-[#3655FF] hover:bg-[#2444EE] text-white border border-[#15162B] rounded-lg text-xs font-display font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <CheckCircle className="w-3.5 h-3.5" />
                  <span>Approve</span>
                </button>
                <button
                  onClick={() => denyDrawPermission(req.participantId)}
                  className="px-2 py-1 bg-white hover:bg-[#FFDAD5] text-[#15162B] border border-[#15162B] rounded-lg text-xs font-display font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>Deny</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Optional First-Time Tour Invitation (non-blocking) */}
      {!tour.hasSeenTour && !tour.isTourOpen && !tourPromptDismissed && (
        <div className="fixed bottom-16 right-4 z-30 hidden md:flex items-center gap-2 bg-[#F8F7F2] border-2 border-[#15162B] shadow-[3px_3px_0px_#15162B] rounded-2xl px-3.5 py-2 text-xs">
          <span className="font-display font-semibold text-[#15162B]">New here?</span>
          <button
            type="button"
            onClick={tour.startTour}
            className="px-2.5 py-1 bg-[#3655FF] text-white rounded-lg font-display font-semibold cursor-pointer"
          >
            Quick tour
          </button>
          <button
            type="button"
            onClick={() => setTourPromptDismissed(true)}
            className="text-[#52566B] hover:text-[#15162B] cursor-pointer px-1"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Full-Viewport Workspace Canvas (Stays mounted regardless of panel state) */}
      <main className="flex-1 relative flex overflow-hidden bg-[#FCFCFD]">
        <WhiteboardCanvas
          roomId={room.id}
          user={whiteboardUser}
          token={localStorage.getItem('auth_token')}
          canDraw={canDraw}
          onRequestDraw={requestDrawPermission}
          drawRequestSent={drawRequestSent}
          drawRequestFeedback={drawRequestFeedback}
          onSyncStatusChange={handleSyncStatusChange}
          onInviteFriends={() => setInviteOpen(true)}
          onToast={pushToast}
        />

        {/* Collapsible Right Participant Panel (Overlay — never resizes canvas) */}
        <ParticipantPanel
          isOpen={participantPanelOpen}
          onClose={() => setParticipantPanelOpen(false)}
          onOpenInvite={() => setInviteOpen(true)}
          participants={participants}
          currentParticipantId={myParticipantId}
          isHost={session.isHost}
          isMuted={currentMuted}
          isSpeaking={currentSpeaking}
          speakingIdentities={speakingIdentities}
          mutedIdentities={mutedIdentities}
          onGrantDrawPermission={grantDrawPermission}
          onRevokeDrawPermission={revokeDrawPermission}
        />
      </main>

      {/* Independent Floating Bottom-Left Voice Dock */}
      <VoiceDock
        voiceStatus={voiceStatus}
        isMuted={currentMuted}
        isSpeaking={currentSpeaking}
        isListenOnly={isListenOnly}
        needsAudioClick={needsAudioClick}
        activeSpeakerName={activeSpeakerName}
        onToggleMute={handleToggleMute}
        onStartAudio={startAudioPlayback}
        onRetryVoice={retryVoice}
      />

      {/* Leave Room Confirmation Dialog */}
      <LeaveRoomDialog
        isOpen={leaveDialogOpen}
        onClose={() => setLeaveDialogOpen(false)}
        onConfirmLeave={() => {
          setLeaveDialogOpen(false);
          onLeave();
        }}
        isHost={session.isHost}
        roomName={room.name}
      />

      {/* First-Time Guided Workspace Tour */}
      <WorkspaceTour
        isOpen={tour.isTourOpen}
        currentStep={tour.currentStep}
        stepIndex={tour.stepIndex}
        totalSteps={tour.totalSteps}
        onNext={tour.nextStep}
        onPrev={tour.prevStep}
        onClose={tour.closeTour}
      />

      {/* Accessible Live-Region Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
};
