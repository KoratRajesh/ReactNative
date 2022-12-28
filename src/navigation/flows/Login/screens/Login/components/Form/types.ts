import { FirebaseAuthTypes } from '@react-native-firebase/auth';

export interface OtpFormWithAuthProps {
  onOtpVerification: (otp: string) => Promise<FirebaseAuthTypes.User>;
}
