import React from 'react';
import { Mic, MicOff, Headphones, RefreshCw, Volume2 } from 'lucide-react';
import { VoiceConnectionState } from '../../hooks/use-livekit-voice';

interface VoiceDockProps {
  voiceStatus: VoiceConnectionState;
  isMuted: boolean;
  isSpeaking: boolean;
  isListenOnly: boolean;
  needsAudioClick: boolean;
  activeSpeakerName?: string | null;
  onToggleMute: () => void;
  onStartAudio: () => void;
  onRetryVoice: () => void;
}

export const VoiceDock: React.FC<VoiceDockProps> = ({
  voiceStatus,
  isMuted,
  isSpeaking,
  isListenOnly,
  needsAudioClick,
  activeSpeakerName,
  onToggleMute,
  onStartAudio,
  onRetryVoice,
}) => {
  const isConnecting =
    voiceStatus === 'connecting' || voiceStatus === 'reconnecting' || voiceStatus === 'retrying';

  const statusText = needsAudioClick
    ? 'Click to join voice'
    : voiceStatus === 'connecting'
    ? 'Connecting voice...'
    : voiceStatus === 'reconnecting'
    ? 'Reconnecting voice...'
    : voiceStatus === 'retrying'
    ? 'Retrying voice...'
    : voiceStatus === 'failed'
    ? 'Voice offline'
    : voiceStatus === 'disconnected'
    ? 'Voice disconnected'
    : isListenOnly
    ? 'Listen-only (mic blocked)'
    : activeSpeakerName
    ? `${activeSpeakerName} is speaking`
    : isSpeaking
    ? 'You are speaking'
    : isMuted
    ? 'Mic muted'
    : 'Voice live';

  return (
    <div
      data-tour="voice-dock"
      className="fixed bottom-4 left-3 sm:left-4 z-30 flex items-center gap-2 font-sans"
    >
      <div className="bg-white border-[1.5px] border-[#15162B] rounded-full px-2 sm:px-2.5 py-1.5 shadow-[3px_3px_0px_#15162B] flex items-center gap-2">
        {/* One-click Mic Toggle */}
        <button
          type="button"
          onClick={needsAudioClick ? onStartAudio : onToggleMute}
          disabled={isListenOnly && !needsAudioClick}
          aria-label={
            needsAudioClick
              ? 'Join voice audio'
              : isListenOnly
              ? 'Microphone permission denied'
              : isMuted
              ? 'Unmute microphone'
              : 'Mute microphone'
          }
          title={
            isListenOnly
              ? 'Allow microphone access in your browser site settings to speak'
              : isMuted
              ? 'Unmute microphone'
              : 'Mute microphone'
          }
          className={`w-9 h-9 rounded-full border-[1.5px] border-[#15162B] flex items-center justify-center transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
            needsAudioClick
              ? 'bg-[#FFDB35] text-[#15162B]'
              : isMuted || isListenOnly
              ? 'bg-[#FFDAD5] text-[#C42616] hover:bg-[#ffc6be]'
              : 'bg-[#3655FF] text-white hover:bg-[#2444EE]'
          }`}
        >
          {needsAudioClick ? (
            <Volume2 className="w-4 h-4" />
          ) : isMuted || isListenOnly ? (
            <MicOff className="w-4 h-4" />
          ) : (
            <Mic className="w-4 h-4" />
          )}
        </button>

        {/* Live Audio Activity Bars */}
        <div className="hidden sm:flex items-center gap-[2.5px] h-4 px-0.5" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((i) => (
            <span
              key={i}
              className={`w-[2.5px] rounded-full transition-all ${
                isSpeaking || Boolean(activeSpeakerName)
                  ? 'h-full bg-[#00AA72] sb-wave-bar'
                  : isConnecting
                  ? 'h-2 bg-[#FFC414] animate-pulse'
                  : 'h-1.5 bg-[#DCDDE5]'
              }`}
              style={{ animationDelay: `${i * 110}ms` }}
            />
          ))}
        </div>

        {/* Status Label */}
        <span className="text-xs font-display font-medium text-[#15162B] whitespace-nowrap pr-1 max-w-[140px] sm:max-w-[180px] truncate">
          {statusText}
        </span>

        {voiceStatus === 'failed' && (
          <button
            type="button"
            onClick={onRetryVoice}
            aria-label="Retry voice connection"
            className="px-2 py-1 rounded-full bg-[#FFDAD5] hover:bg-[#ffc6be] border border-[#15162B] text-[11px] font-display font-semibold text-[#15162B] inline-flex items-center gap-1 cursor-pointer"
          >
            <RefreshCw className="w-3 h-3" aria-hidden="true" />
            <span>Retry</span>
          </button>
        )}

        <Headphones className="hidden md:block w-3.5 h-3.5 text-[#52566B] mr-1" aria-hidden="true" />
      </div>
    </div>
  );
};
