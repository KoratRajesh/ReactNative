import { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { OnboardingFlowStackParamList } from '../../types';

export type Profession = { id: number; name: 'Studying' | 'Working' };
export type RenderProfessions = Profession[];

export type Props = NativeStackScreenProps<
  OnboardingFlowStackParamList,
  'Profession'
>;
