import type { BlurViewProps } from 'expo-blur';

export type Props = Omit<BlurViewProps, 'intensity' | 'tint'>;
