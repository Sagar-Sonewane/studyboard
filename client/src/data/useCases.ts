export interface UseCaseItem {
  id: 'students' | 'teachers' | 'developers' | 'teams';
  label: string;
  title: string;
  description: string;
  highlights: string[];
  ctaText: string;
  accentBg: string;
}

export const USE_CASES: UseCaseItem[] = [
  {
    id: 'students',
    label: 'Students',
    title: 'Make group study sessions more productive.',
    description:
      'Work through difficult questions, explain concepts to friends and revise study material together.',
    highlights: [
      'Upload past exam PDFs and mark up solutions side by side',
      'Talk through tricky steps with built-in voice chat',
      'Fork a private copy to test your own answer first',
    ],
    ctaText: 'Start a study session',
    accentBg: '#EAF0FF',
  },
  {
    id: 'teachers',
    label: 'Teachers',
    title: 'Explain concepts as naturally as you would in a classroom.',
    description:
      'Guide students visually on a shared canvas, control who can draw, and keep everyone focused on the same page.',
    highlights: [
      'Host draw-permission controls keep the board clean',
      'Follow-host viewport keeps students looking at your current step',
      'Share one invite link so students join without creating accounts',
    ],
    ctaText: 'Create a teaching room',
    accentBg: '#FFF4AD',
  },
  {
    id: 'developers',
    label: 'Developers',
    title: 'Visualise the logic behind your code.',
    description:
      'Sketch system architecture, trace data structures, and debug state machines live while talking it through.',
    highlights: [
      'Draw trees, graphs, arrows, and flowcharts with shape tools',
      'Pin sticky notes for edge cases and time complexity',
      'Real-time CRDT sync keeps every edit instant across cursors',
    ],
    ctaText: 'Start solving together',
    accentBg: '#CFF5E5',
  },
  {
    id: 'teams',
    label: 'Teams',
    title: 'Turn scattered ideas into a shared plan.',
    description:
      'Brainstorm with sticky notes, review uploaded mockups or docs, and align on next steps in one browser tab.',
    highlights: [
      'Zero downloads — guests join directly from an invite link',
      'Toggle ink annotations on or off over shared documents',
      'Speak and sketch simultaneously without switching apps',
    ],
    ctaText: 'Start brainstorming',
    accentBg: '#E7E5FF',
  },
];
