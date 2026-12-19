import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../lib/auth-context';
import { getRoomByInviteCode, joinRoom, RoomDetails, JoinRoomResponse } from '../../lib/api';
import { RoomErrorScreen } from './RoomErrorScreen';
import { X, User as UserIcon, Loader2, AlertCircle, ArrowRight } from 'lucide-react';
import { BrandLogo } from '../shared/BrandLogo';
import { StickyMascot } from '../shared/StickyMascot';
import { PrimaryButton } from '../shared/PrimaryButton';
import { SecondaryButton } from '../shared/SecondaryButton';

interface JoinRoomModalProps {
  isOpen: boolean;
  initialInviteCode?: string;
  isStandalone?: boolean;
  onClose: () => void;
  onRoomJoined: (joined: JoinRoomResponse & { roomDetails?: RoomDetails }) => void;
}

export const JoinRoomModal: React.FC<JoinRoomModalProps> = ({
  isOpen,
  initialInviteCode = '',
  isStandalone = false,
  onClose,
  onRoomJoined,
}) => {
  const { user, token, displayName } = useAuth();
  const [inviteCode, setInviteCode] = useState(initialInviteCode);
  const [guestName, setGuestName] = useState('');
  const [roomDetails, setRoomDetails] = useState<RoomDetails | null>(null);
  const [resolving, setResolving] = useState(false);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [roomErrorType, setRoomErrorType] = useState<'expired' | 'ended' | 'invalid' | null>(null);

  const resolveInvite = useCallback(async (rawCode: string) => {
    const cleanCode = rawCode.trim();
    if (!cleanCode) return;

    setResolving(true);
    setError(null);
    setRoomErrorType(null);
    try {
      const details = await getRoomByInviteCode(cleanCode);
      setRoomDetails(details);
    } catch (err: any) {
      const code = err?.code;
      if (code === 'RoomEnded') {
        setRoomErrorType('ended');
      } else if (code === 'RoomExpired') {
        setRoomErrorType('expired');
      } else if (code === 'NotFound' || err?.status === 404) {
        setRoomErrorType('invalid');
      }
      setError(err.message || "We couldn't find a room with that code or link.");
      setRoomDetails(null);
    } finally {
      setResolving(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen && initialInviteCode) {
      setInviteCode(initialInviteCode);
      resolveInvite(initialInviteCode);
    }
  }, [isOpen, initialInviteCode, resolveInvite]);

  useEffect(() => {
    if (!isOpen || isStandalone) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, isStandalone, onClose]);

  if (!isOpen) return null;

  const parseInviteInput = (raw: string): string => {
    let clean = raw.trim();
    if (clean.includes('/room/')) {
      clean = clean.split('/room/')[1]?.split('?')[0]?.split('/')[0] || clean;
    } else if (clean.includes('join=')) {
      clean = clean.split('join=')[1]?.split('&')[0] || clean;
    }
    return clean;
  };

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomDetails || joining) return;

    if (!user && !guestName.trim()) {
      setError('Please enter your display name to join as a guest.');
      return;
    }

    setJoining(true);
    setError(null);
    try {
      const result = await joinRoom(roomDetails.id, {
        token: user ? token : undefined,
        guestName: !user ? guestName.trim() : undefined,
      });

      onRoomJoined({
        ...result,
        roomDetails,
      });
      onClose();
    } catch (err: any) {
      if (err?.code === 'RoomEnded') {
        setRoomErrorType('ended');
      } else if (err?.code === 'RoomExpired') {
        setRoomErrorType('expired');
      }
      setError(err.message || 'Unable to join room right now. Please try again.');
    } finally {
      setJoining(false);
    }
  };

  if (isStandalone && roomErrorType) {
    return (
      <RoomErrorScreen
        type={roomErrorType}
        onJoinAnother={() => {
          setRoomErrorType(null);
          setError(null);
          setRoomDetails(null);
        }}
        onBackHome={() => {
          window.location.href = '/';
        }}
      />
    );
  }

  return (
    <div
      role={isStandalone ? undefined : 'dialog'}
      aria-modal={isStandalone ? undefined : 'true'}
      aria-labelledby="join-room-title"
      className={
        isStandalone
          ? 'min-h-screen bg-[#F8F7F2] flex flex-col items-center justify-center p-4'
          : 'fixed inset-0 z-50 bg-[#15162B]/45 backdrop-blur-[2px] flex items-center justify-center p-4 animate-in fade-in duration-150'
      }
      onMouseDown={(e) => {
        if (!isStandalone && e.target === e.currentTarget) onClose();
      }}
    >
      {isStandalone && (
        <a
          href="/"
          aria-label="StudyBoard home"
          className="flex items-center min-h-[44px] mb-8 cursor-pointer"
        >
          <BrandLogo variant="full" surface="light" height={36} label="" />
        </a>
      )}

      <div className="relative bg-[#F8F7F2] rounded-[22px] max-w-[500px] w-[calc(100vw-32px)] sm:w-full border-2 border-[#15162B] shadow-[5px_5px_0px_#15162B] p-6 sm:p-7 overflow-hidden animate-in zoom-in-95 duration-200">
        {!isStandalone && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="absolute top-5 right-5 w-9 h-9 rounded-[10px] border-[1.5px] border-[#15162B] bg-white hover:bg-[#FFDAD5] text-[#15162B] transition-colors flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>
        )}

        {/* Header */}
        <div className="flex items-start gap-3.5 pr-10 mb-5">
          <StickyMascot size={44} mood="idle" />
          <div>
            <h2 id="join-room-title" className="font-display font-bold text-2xl text-[#15162B] leading-tight">
              Join your study group.
            </h2>
            <p className="mt-1 text-sm text-[#52566B]">
              Enter your invitation details to start collaborating.
            </p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 p-3 rounded-xl bg-[#FFDAD5] border-[1.5px] border-[#15162B] text-xs font-medium text-[#15162B] flex items-start gap-2"
          >
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-[#C42616]" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {!roomDetails ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              resolveInvite(parseInviteInput(inviteCode));
            }}
            className="space-y-4"
          >
            <div>
              <label
                htmlFor="join-invite-input"
                className="block text-sm font-display font-semibold text-[#15162B] mb-1.5"
              >
                Room code or invitation link
              </label>
              <input
                id="join-invite-input"
                type="text"
                autoFocus
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value)}
                placeholder="e.g. abc-xyz or https://.../room/abc-xyz"
                className="w-full px-3.5 py-2.5 text-sm border-2 border-[#15162B] rounded-[12px] bg-white text-[#15162B] font-mono placeholder:font-sans placeholder:text-[#52566B]/60 focus:outline-none focus:ring-2 focus:ring-[#3655FF]"
              />
            </div>

            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 pt-1">
              {!isStandalone && (
                <SecondaryButton type="button" onClick={onClose}>
                  Cancel
                </SecondaryButton>
              )}
              <PrimaryButton
                type="submit"
                showArrow={false}
                disabled={resolving || !inviteCode.trim()}
                className="disabled:opacity-50"
              >
                {resolving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>Finding room...</span>
                  </>
                ) : (
                  <>
                    <span>Continue</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </>
                )}
              </PrimaryButton>
            </div>
          </form>
        ) : (
          <form onSubmit={handleJoin} className="space-y-5">
            {/* Confirmed Room Card */}
            <div className="p-4 bg-white border-[1.5px] border-[#15162B] rounded-2xl space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#52566B]">Room found</span>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-display font-semibold text-[#15162B] bg-[#CFF5E5] px-2.5 py-0.5 rounded-full border border-[#15162B]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#00AA72]" aria-hidden="true" />
                  Live
                </span>
              </div>
              <div className="text-lg font-display font-bold text-[#15162B] truncate">
                {roomDetails.name}
              </div>
              <div className="text-xs text-[#52566B]">
                Hosted by <strong className="text-[#15162B]">{roomDetails.hostName}</strong>
              </div>
            </div>

            {user ? (
              <div className="p-3.5 bg-[#FFF4AD] border-[1.5px] border-[#15162B] rounded-xl">
                <div className="text-xs text-[#52566B]">Joining as</div>
                <div className="text-sm text-[#15162B] font-display font-bold mt-0.5">
                  {displayName || user.email}
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="join-guest-name"
                    className="block text-sm font-display font-semibold text-[#15162B]"
                  >
                    Display name
                  </label>
                  <span className="text-[11px] font-display font-medium text-[#00875A] bg-[#CFF5E5] px-2 py-0.5 rounded-full border border-[#15162B]/20">
                    Guests join free
                  </span>
                </div>
                <div className="relative">
                  <UserIcon className="w-4 h-4 absolute left-3.5 top-3 text-[#52566B]" aria-hidden="true" />
                  <input
                    id="join-guest-name"
                    type="text"
                    required
                    autoFocus
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Your name (e.g. Anya)"
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm border-2 border-[#15162B] rounded-[12px] bg-white text-[#15162B] focus:outline-none focus:ring-2 focus:ring-[#3655FF]"
                  />
                </div>
              </div>
            )}

            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
              <SecondaryButton type="button" onClick={() => setRoomDetails(null)}>
                Change code
              </SecondaryButton>
              <PrimaryButton
                type="submit"
                showArrow={false}
                disabled={joining}
                className="flex-1 disabled:opacity-50"
              >
                {joining ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>Joining room...</span>
                  </>
                ) : (
                  <>
                    <span>Join room</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </>
                )}
              </PrimaryButton>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
