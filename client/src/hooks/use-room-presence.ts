import { useState, useEffect, useRef, useCallback } from 'react';
import { WS_BASE_URL } from '../lib/api';

export interface ParticipantState {
  participantId: string;
  roomId: string;
  userId?: string | null;
  guestName?: string | null;
  displayName: string;
  isHost: boolean;
  canDraw: boolean;
  color: string;
  muted: boolean;
  speaking: boolean;
  joinedAt: string;
}

export interface DrawPermissionRequest {
  requestId?: string;
  participantId: string;
  displayName: string;
  timestamp: string;
  state?: 'pending';
}

export type PresenceConnectionStatus =
  | 'initialising'
  | 'connecting'
  | 'joining'
  | 'connected'
  | 'reconnecting'
  | 'offline'
  | 'failed'
  | 'room_ended'
  | 'room_expired';

export type DrawRequestState =
  | 'idle'
  | 'sending'
  | 'pending'
  | 'approved'
  | 'declined'
  | 'failed';

interface UseRoomPresenceOptions {
  roomId: string;
  participantId?: string;
  userId?: string | null;
  guestName?: string | null;
  displayName: string;
  isHost: boolean;
}

export function useRoomPresence({
  roomId,
  participantId,
  userId,
  guestName,
  displayName,
  isHost,
}: UseRoomPresenceOptions) {
  const [participants, setParticipants] = useState<ParticipantState[]>([]);
  const [hasLoadedRoster, setHasLoadedRoster] = useState(false);
  const [presenceStatus, setPresenceStatus] = useState<PresenceConnectionStatus>('initialising');
  const [isSlowConnection, setIsSlowConnection] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [canDraw, setCanDraw] = useState<boolean>(Boolean(isHost));
  const [myColor, setMyColor] = useState<string>(isHost ? '#d97706' : '#3655FF');
  const [pendingDrawRequests, setPendingDrawRequests] = useState<DrawPermissionRequest[]>([]);
  const [drawRequestState, setDrawRequestState] = useState<DrawRequestState>('idle');
  const [drawRequestFeedback, setDrawRequestFeedback] = useState<string | null>(null);

  const socketRef = useRef<WebSocket | null>(null);
  const myParticipantIdRef = useRef<string>(participantId || `p-${Date.now()}`);
  const reconnectAttemptRef = useRef(0);
  const reconnectTimerRef = useRef<number | null>(null);
  const slowTimerRef = useRef<number | null>(null);
  const ackTimerRef = useRef<number | null>(null);
  const intentionalCloseRef = useRef(false);
  const [reconnectTrigger, setReconnectTrigger] = useState(0);

  // Keep participantId ref synced if session updates asynchronously after room creation
  useEffect(() => {
    if (participantId && participantId !== myParticipantIdRef.current) {
      myParticipantIdRef.current = participantId;
      if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
        socketRef.current.send(
          JSON.stringify({
            type: 'room:join',
            payload: {
              roomId,
              participantId,
              userId: userId || null,
              guestName: guestName || null,
              displayName: displayName || 'Participant',
              isHost: Boolean(isHost),
              muted: isMuted,
              speaking: isSpeaking,
            },
          })
        );
      }
    }
  }, [participantId, roomId, userId, guestName, displayName, isHost, isMuted, isSpeaking]);

  const sendWsMessage = useCallback((type: string, payload?: any): boolean => {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.send(
        JSON.stringify({
          type,
          payload,
          timestamp: new Date().toISOString(),
        })
      );
      return true;
    }
    return false;
  }, []);

  const manualReconnect = useCallback(() => {
    if (reconnectTimerRef.current) {
      window.clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }
    reconnectAttemptRef.current = 0;
    setReconnectTrigger((n) => n + 1);
  }, []);

  // Connect and subscribe to room with bounded exponential backoff + jitter
  useEffect(() => {
    if (!roomId) return;

    let isMounted = true;
    intentionalCloseRef.current = false;

    const connect = () => {
      if (!isMounted) return;

      if (slowTimerRef.current) window.clearTimeout(slowTimerRef.current);
      setIsSlowConnection(false);
      setPresenceStatus((prev) => (prev === 'reconnecting' ? 'reconnecting' : 'connecting'));

      slowTimerRef.current = window.setTimeout(() => {
        if (isMounted) setIsSlowConnection(true);
      }, 4500);

      const wsUrl = `${WS_BASE_URL}/ws`;
      const socket = new WebSocket(wsUrl);
      socketRef.current = socket;

      socket.onopen = () => {
        if (!isMounted) return;
        reconnectAttemptRef.current = 0;
        setPresenceStatus('joining');

        socket.send(
          JSON.stringify({
            type: 'room:join',
            payload: {
              roomId,
              participantId: myParticipantIdRef.current,
              userId: userId || null,
              guestName: guestName || null,
              displayName: displayName || 'Participant',
              isHost: Boolean(isHost),
              muted: isMuted,
              speaking: isSpeaking,
            },
          })
        );
      };

      socket.onmessage = (event) => {
        if (!isMounted) return;
        try {
          const message = JSON.parse(event.data);

          switch (message.type) {
            case 'presence:sync': {
              if (slowTimerRef.current) window.clearTimeout(slowTimerRef.current);
              setIsSlowConnection(false);
              setPresenceStatus('connected');
              setHasLoadedRoster(true);

              if (Array.isArray(message.payload?.participants)) {
                setParticipants(message.payload.participants);
              }
              if (message.payload?.myColor) {
                setMyColor(message.payload.myColor);
              }
              if (typeof message.payload?.canDraw === 'boolean') {
                setCanDraw(message.payload.canDraw);
              }
              if (Array.isArray(message.payload?.pendingDrawRequests)) {
                setPendingDrawRequests(message.payload.pendingDrawRequests);
              }
              if (message.payload?.myPendingDrawRequest) {
                setDrawRequestState('pending');
              }
              break;
            }

            case 'presence:join': {
              const newParticipant: ParticipantState = message.payload;
              if (newParticipant) {
                setParticipants((prev) => {
                  const filtered = prev.filter((p) => p.participantId !== newParticipant.participantId);
                  return [...filtered, newParticipant];
                });
              }
              break;
            }

            case 'presence:leave': {
              const { participantId: leftId } = message.payload || {};
              if (leftId) {
                setParticipants((prev) => prev.filter((p) => p.participantId !== leftId));
                setPendingDrawRequests((prev) => prev.filter((r) => r.participantId !== leftId));
              }
              break;
            }

            case 'presence:mic_status': {
              const { participantId: targetId, muted } = message.payload || {};
              if (targetId) {
                setParticipants((prev) =>
                  prev.map((p) => (p.participantId === targetId ? { ...p, muted } : p))
                );
              }
              break;
            }

            case 'presence:speaking': {
              const { participantId: targetId, speaking } = message.payload || {};
              if (targetId) {
                setParticipants((prev) =>
                  prev.map((p) => (p.participantId === targetId ? { ...p, speaking } : p))
                );
              }
              break;
            }

            case 'board:draw_permission_ack': {
              if (ackTimerRef.current) window.clearTimeout(ackTimerRef.current);
              setDrawRequestState('pending');
              setDrawRequestFeedback(null);
              break;
            }

            case 'board:draw_permission_requested': {
              if (isHost && message.payload) {
                const req: DrawPermissionRequest = message.payload;
                setPendingDrawRequests((prev) => {
                  if (prev.some((r) => r.participantId === req.participantId)) {
                    return prev;
                  }
                  return [...prev, req];
                });
              }
              break;
            }

            case 'board:draw_permission_granted': {
              const { participantId: targetId } = message.payload || {};
              if (targetId) {
                setParticipants((prev) =>
                  prev.map((p) => (p.participantId === targetId ? { ...p, canDraw: true } : p))
                );
                setPendingDrawRequests((prev) => prev.filter((r) => r.participantId !== targetId));

                if (targetId === myParticipantIdRef.current) {
                  setCanDraw(true);
                  setDrawRequestState('approved');
                  setDrawRequestFeedback('Drawing enabled');
                  window.setTimeout(() => setDrawRequestFeedback(null), 2500);
                }
              }
              break;
            }

            case 'board:draw_permission_denied': {
              const { participantId: targetId } = message.payload || {};
              if (targetId) {
                setPendingDrawRequests((prev) => prev.filter((r) => r.participantId !== targetId));

                if (targetId === myParticipantIdRef.current) {
                  setDrawRequestState('declined');
                  setDrawRequestFeedback('Request declined');
                }
              }
              break;
            }

            case 'board:draw_permission_revoked': {
              const { participantId: targetId } = message.payload || {};
              if (targetId) {
                setParticipants((prev) =>
                  prev.map((p) => (p.participantId === targetId ? { ...p, canDraw: false } : p))
                );

                if (targetId === myParticipantIdRef.current) {
                  setCanDraw(false);
                  setDrawRequestState('idle');
                  setDrawRequestFeedback('Drawing permission revoked');
                  window.setTimeout(() => setDrawRequestFeedback(null), 3000);
                }
              }
              break;
            }

            case 'room:ended': {
              intentionalCloseRef.current = true;
              setPresenceStatus('room_ended');
              break;
            }

            case 'room:expired': {
              intentionalCloseRef.current = true;
              setPresenceStatus('room_expired');
              break;
            }
          }
        } catch (err) {
          console.error('[useRoomPresence] Error handling message:', err);
        }
      };

      socket.onclose = (event) => {
        if (!isMounted) return;
        if (slowTimerRef.current) window.clearTimeout(slowTimerRef.current);

        if (event.code === 4001) {
          // Closed because room ended or expired
          return;
        }

        if (intentionalCloseRef.current) {
          setPresenceStatus('offline');
          return;
        }

        // Bounded exponential backoff with jitter (max 5 attempts)
        if (reconnectAttemptRef.current < 5) {
          reconnectAttemptRef.current += 1;
          const baseMs = Math.min(1000 * Math.pow(2, reconnectAttemptRef.current - 1), 15000);
          const jitterMs = Math.floor(Math.random() * 500);
          setPresenceStatus('reconnecting');
          reconnectTimerRef.current = window.setTimeout(connect, baseMs + jitterMs);
        } else {
          setPresenceStatus('failed');
        }
      };

      socket.onerror = () => {
        // onclose handles state transition and backoff
      };
    };

    connect();

    return () => {
      isMounted = false;
      intentionalCloseRef.current = true;
      if (reconnectTimerRef.current) window.clearTimeout(reconnectTimerRef.current);
      if (slowTimerRef.current) window.clearTimeout(slowTimerRef.current);
      if (ackTimerRef.current) window.clearTimeout(ackTimerRef.current);
      if (socketRef.current) {
        if (socketRef.current.readyState === WebSocket.OPEN) {
          socketRef.current.send(JSON.stringify({ type: 'room:leave', payload: { roomId } }));
        }
        socketRef.current.close();
        socketRef.current = null;
      }
    };
  }, [roomId, userId, guestName, displayName, isHost, reconnectTrigger]);

  // Request draw permission (ONLY transitions to pending on server ack)
  const requestDrawPermission = useCallback(() => {
    if (presenceStatus !== 'connected') {
      setDrawRequestState('failed');
      setDrawRequestFeedback('Reconnect to request drawing access.');
      return;
    }
    if (drawRequestState === 'sending' || drawRequestState === 'pending') {
      return;
    }

    setDrawRequestState('sending');
    setDrawRequestFeedback(null);

    const sent = sendWsMessage('board:draw_permission_requested', {
      participantId: myParticipantIdRef.current,
      displayName,
    });

    if (!sent) {
      setDrawRequestState('failed');
      setDrawRequestFeedback("Couldn't send your request. Try again.");
      return;
    }

    if (ackTimerRef.current) window.clearTimeout(ackTimerRef.current);
    ackTimerRef.current = window.setTimeout(() => {
      setDrawRequestState((prev) => {
        if (prev === 'sending') {
          setDrawRequestFeedback("Couldn't send your request. Try again.");
          return 'failed';
        }
        return prev;
      });
    }, 6000);
  }, [presenceStatus, drawRequestState, displayName, sendWsMessage]);

  const grantDrawPermission = useCallback(
    (targetParticipantId: string) => {
      sendWsMessage('board:draw_permission_granted', {
        participantId: targetParticipantId,
      });
      setPendingDrawRequests((prev) => prev.filter((r) => r.participantId !== targetParticipantId));
    },
    [sendWsMessage]
  );

  const denyDrawPermission = useCallback(
    (targetParticipantId: string) => {
      sendWsMessage('board:draw_permission_denied', {
        participantId: targetParticipantId,
      });
      setPendingDrawRequests((prev) => prev.filter((r) => r.participantId !== targetParticipantId));
    },
    [sendWsMessage]
  );

  const revokeDrawPermission = useCallback(
    (targetParticipantId: string) => {
      sendWsMessage('board:draw_permission_revoked', {
        participantId: targetParticipantId,
      });
    },
    [sendWsMessage]
  );

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      sendWsMessage('presence:mic_status', { roomId, muted: next });
      setParticipants((list) =>
        list.map((p) => (p.participantId === myParticipantIdRef.current ? { ...p, muted: next } : p))
      );
      return next;
    });
  }, [roomId, sendWsMessage]);

  const toggleSpeaking = useCallback(() => {
    setIsSpeaking((prev) => {
      const next = !prev;
      sendWsMessage('presence:speaking', { roomId, speaking: next });
      setParticipants((list) =>
        list.map((p) => (p.participantId === myParticipantIdRef.current ? { ...p, speaking: next } : p))
      );
      return next;
    });
  }, [roomId, sendWsMessage]);

  return {
    participants,
    participantCount: participants.length,
    hasLoadedRoster,
    presenceStatus,
    isConnected: presenceStatus === 'connected',
    isSlowConnection,
    reconnectPresence: manualReconnect,
    myParticipantId: myParticipantIdRef.current,
    myColor,
    isMuted,
    isSpeaking,
    canDraw,
    pendingDrawRequests,
    drawRequestState,
    drawRequestSent: drawRequestState === 'pending' || drawRequestState === 'sending',
    drawRequestFeedback,
    requestDrawPermission,
    grantDrawPermission,
    denyDrawPermission,
    revokeDrawPermission,
    toggleMute,
    toggleSpeaking,
  };
}
