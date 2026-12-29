const FAIL_PREFIXES = [
  'Cooked.',
  'Negative aura.',
  'Chat, is this real?',
  'Bro got bamboozled.',
  'Certified smooth move.',
  'Not locked in.',
  'Emotional damage.',
  'Read it again, legend.',
];

export function randomFailPrefix(): string {
  return FAIL_PREFIXES[Math.floor(Math.random() * FAIL_PREFIXES.length)];
}

export interface Diagnosis {
  title: string;
  caption: string;
  tone: 'elite' | 'mid' | 'cooked' | 'toaster';
}

export function getDiagnosis(iq: number): Diagnosis {
  if (iq >= 90) {
    return {
      title: 'Suspiciously Locked In',
      caption: 'Either you have elite pattern recognition or you definitely peeked at the hints.',
      tone: 'elite',
    };
  }
  if (iq >= 55) {
    return {
      title: 'Mild Scroll Fatigue',
      caption: 'Functional human. Still fell for at least two obvious red buttons.',
      tone: 'mid',
    };
  }
  if (iq >= 15) {
    return {
      title: 'Main Character in a Loading Screen',
      caption: 'Confidence was high. Reading comprehension was on vacation.',
      tone: 'cooked',
    };
  }
  if (iq >= -25) {
    return {
      title: 'Wi-Fi Connected, Brain Offline',
      caption: 'Two neurons left and both of them are arguing about 9 + 10.',
      tone: 'cooked',
    };
  }
  return {
    title: 'Certified Burnt Toaster',
    caption: 'Frame this certificate. Nobody gets bamboozled quite like you did.',
    tone: 'toaster',
  };
}

export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  if (mins === 0) return `${secs}s`;
  return `${mins}m ${secs.toString().padStart(2, '0')}s`;
}
