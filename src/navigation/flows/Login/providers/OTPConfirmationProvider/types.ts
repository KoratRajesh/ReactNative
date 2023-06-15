import type { Dispatch, ReactNode, SetStateAction } from 'react';
import type { FirebaseAuthTypes } from '@react-native-firebase/auth';

export interface Props {
  children: ReactNode;
}

export type ProviderValue = FirebaseAuthTypes.ConfirmationResult | null;
export type ProviderSetter = Dispatch<SetStateAction<ProviderValue>> | null;
