import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../lib/auth-context';
import { createRoom, RoomDetails } from '../../lib/api';
import { ArrowRight, ShieldAlert, Check, Copy } from 'lucide-react';
import { AppDialog } from '../shared/AppDialog';
import { StickyMascot } from '../shared/StickyMascot';
import { InviteDetails } from '../shared/InviteDetails';
import { PrimaryButton } from '../shared/PrimaryButton';
import { SecondaryButton } from '../shared/SecondaryButton';
import { useClipboard } from '../../hooks/useClipboard';

interface CreateRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRoomCreated: (room: RoomDetails) => void;
}

export const CreateRoomModal: React.FC<CreateRoomModalProps> = ({
  isOpen,
  onClose,
  onRoomCreated,
}) => {
  const { user, token, displayName } = useAuth();
  const [roomName, setRoomName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdRoom, setCreatedRoom] = useState<RoomDetails | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { copiedKey, copy } = useClipboard(2000);

  useEffect(() => {
    if (isOpen && !createdRoom && user) {
      window.setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [isOpen, createdRoom, user]);

  const getInviteLink = (inviteCode: string) => {
    return `${window.location.origin}/room/${inviteCode}`;
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    if (!token) {
      setError('You must be signed in to create a study room.');
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const targetName = roomName.trim() || `${displayName || 'Study'}'s Room`;
      const room = await createRoom(targetName, token);
      setCreatedRoom(room);
    } catch (err: any) {
      setError(err.message || 'Could not create room. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleEnter = () => {
    if (createdRoom) {
      const roomToEnter = createdRoom;
      setCreatedRoom(null);
      setRoomName('');
      onRoomCreated(roomToEnter);
      onClose();
    }
  };

  return (
    <AppDialog isOpen={isOpen} onClose={onClose} titleId="create-room-title">
      {!user ? (
        <div className="pt-2 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#FFDAD5] border-2 border-[#15162B] flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6 text-[#C42616]" aria-hidden="true" />
          </div>
          <div>
            <h2 id="create-room-title" className="font-display font-bold text-2xl text-[#15162B]">
              Sign in required
            </h2>
            <p className="mt-1.5 text-sm text-[#52566B] leading-relaxed">
              Creating rooms requires a host account. Guests can still join any room free without signing in.
            </p>
          </div>
          <SecondaryButton className="w-full" onClick={onClose}>
            Close
          </SecondaryButton>
        </div>
      ) : loading ? (
        <div className="py-8 text-center space-y-4">
          <StickyMascot size={56} mood="loading" />
          <div>
            <h2 id="create-room-title" className="font-display font-bold text-2xl text-[#15162B]">
              Preparing your workspace...
            </h2>
            <p className="mt-1 text-sm text-[#52566B]">
              Setting up your shared whiteboard and voice room.
            </p>
          </div>
        </div>
      ) : !createdRoom ? (
        <form onSubmit={handleCreate} className="space-y-5">
          <div className="flex items-start gap-3.5 pr-10">
            <StickyMascot size={46} mood="idle" />
            <div>
              <h2 id="create-room-title" className="font-display font-bold text-2xl text-[#15162B] leading-tight">
                Let&apos;s create your study room.
              </h2>
              <p className="mt-1 text-sm text-[#52566B]">
                Give your room a name and invite others to collaborate.
              </p>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-[#FFDAD5] border-[1.5px] border-[#15162B] text-xs font-medium text-[#15162B]"
            >
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="create-room-name"
              className="block text-sm font-display font-semibold text-[#15162B] mb-1.5"
            >
              Room name
            </label>
            <input
              ref={inputRef}
              id="create-room-name"
              type="text"
              value={roomName}
              onChange={(e) => setRoomName(e.target.value)}
              placeholder="DSA study group"
              className="w-full px-3.5 py-2.5 text-sm border-2 border-[#15162B] rounded-[12px] bg-white text-[#15162B] placeholder:text-[#52566B]/60 focus:outline-none focus:ring-2 focus:ring-[#3655FF]"
            />
            {displayName && (
              <p className="mt-1.5 text-xs text-[#52566B]">
                Hosting as <strong className="text-[#15162B]">{displayName}</strong>
              </p>
            )}
          </div>

          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 pt-1">
            <SecondaryButton type="button" onClick={onClose}>
              Cancel
            </SecondaryButton>
            <PrimaryButton type="submit" showArrow={false}>
              <span>Create room</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </PrimaryButton>
          </div>
        </form>
      ) : (
        <div className="space-y-5">
          <div className="flex items-start gap-3.5 pr-10">
            <StickyMascot size={50} mood="celebrate" />
            <div>
              <h2 id="create-room-title" className="font-display font-bold text-2xl text-[#15162B] leading-tight">
                Your room is ready!
              </h2>
              <p className="mt-1 text-sm text-[#52566B]">
                Invite your friends or jump straight into the board.
              </p>
            </div>
          </div>

          <div className="bg-white/80 border-[1.5px] border-[#DCDDE5] rounded-2xl p-4">
            <InviteDetails
              roomName={createdRoom.name}
              inviteCode={createdRoom.inviteCode}
              inviteUrl={getInviteLink(createdRoom.inviteCode)}
            />
          </div>

          <div className="flex flex-col sm:flex-row items-stretch gap-2.5">
            <SecondaryButton
              type="button"
              className="sm:flex-1"
              onClick={() => copy(getInviteLink(createdRoom.inviteCode), 'footer-link')}
            >
              {copiedKey === 'footer-link' ? (
                <>
                  <Check className="w-4 h-4 text-[#00875A]" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" aria-hidden="true" />
                  <span>Copy invite link</span>
                </>
              )}
            </SecondaryButton>
            <PrimaryButton type="button" showArrow={false} className="sm:flex-1" onClick={handleEnter}>
              <span>Enter room</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </PrimaryButton>
          </div>
        </div>
      )}
    </AppDialog>
  );
};
