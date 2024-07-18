import { CompositeScreenProps } from '@react-navigation/native';
import { AIBotFlowStackParamList } from '../../types';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { HomeScreenTabParamList } from '../../../../types';

export type Props = CompositeScreenProps<
  NativeStackScreenProps<AIBotFlowStackParamList, 'PersonaSelectionScreen'>,
  NativeStackScreenProps<HomeScreenTabParamList>
>;
