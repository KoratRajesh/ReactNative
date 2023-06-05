import type { FirebaseAuthTypes } from '@react-native-firebase/auth';

export interface Args {
  countryCode: string;
}

type LoginState = {
  number: string;
  confirmation: FirebaseAuthTypes.ConfirmationResult | null;
};

type Payload =
  | { type: 'RESET' }
  | {
      type: 'SAVE';
      number: string;
      confirmation: FirebaseAuthTypes.ConfirmationResult;
    };

export type Reducer = (state: LoginState, payload: Payload) => LoginState;
