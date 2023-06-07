import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { OnboardingFlowStackParamList } from '../../types';
import { ProfessionRoute } from '../AgeForm';

export type Profession = { id: number; name: 'Studying' | 'Working' };
export type RenderProfessions = Profession[];

export type Props = NativeStackScreenProps<
  OnboardingFlowStackParamList,
  'Profession'
>;
export type BasicDetails = ProfessionRoute & {
  school?: string;
  work?: string;
};
