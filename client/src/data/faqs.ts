export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQS: FaqItem[] = [
  {
    id: 'what-is-studyboard',
    question: 'What is StudyBoard?',
    answer:
      'StudyBoard is a browser-based collaborative whiteboard with built-in live voice chat, PDF/image markup, and private board copies inside one shared room.',
  },
  {
    id: 'is-it-free',
    question: 'Is StudyBoard free to use?',
    answer:
      'Yes. The Free Tier includes unlimited rooms with up to 5 participants per room, 10MB file uploads, live voice chat, and private board forking. Paid Day Pass and Monthly Pro tiers are currently marked Coming soon.',
  },
  {
    id: 'guest-accounts',
    question: 'Do I need an account to join a room?',
    answer:
      'No. Only the room host needs an account to create a room. Guests can join immediately using an invite link or room code by entering a display name.',
  },
  {
    id: 'how-to-invite',
    question: 'How do I invite my friends?',
    answer:
      'After creating a room, copy the invite link or room code from the room header and share it with your group. Anyone with the link can join directly in their browser.',
  },
  {
    id: 'participant-limit',
    question: 'How many participants can join a room?',
    answer:
      'On the current Free Tier, each room supports up to 5 active participants.',
  },
  {
    id: 'mobile-support',
    question: 'Can I use StudyBoard on my phone?',
    answer:
      'Yes. Both the landing page and the collaborative room interface work on mobile browsers with touch drawing and responsive call controls.',
  },
  {
    id: 'install-required',
    question: 'Do I need to install anything?',
    answer:
      'No downloads or browser extensions are required. StudyBoard runs entirely in modern desktop and mobile web browsers.',
  },
  {
    id: 'draw-permissions',
    question: 'Can everyone draw at the same time?',
    answer:
      'By default, the host can draw immediately while guests join in view mode to keep the board organized. Guests can click Request to draw, and the host can approve or revoke drawing access per participant at any time.',
  },
  {
    id: 'leave-room',
    question: 'What happens when I leave a room?',
    answer:
      'You are disconnected from the room presence and voice session. Your active room state stays intact for remaining participants in the session.',
  },
  {
    id: 'private-copies',
    question: 'How do private board copies work?',
    answer:
      'Any participant can click Fork my board to create a personal copy of the shared whiteboard. Edits made on your forked copy stay private to you and do not change the shared group board, and you can switch back anytime.',
  },
  {
    id: 'without-mic',
    question: 'Can I use the board without my microphone?',
    answer:
      'Yes. If you deny microphone permission or have no mic connected, StudyBoard connects in listen-only mode so you can still hear others and collaborate on the whiteboard.',
  },
];
