export interface OtpFormWithAuthProps {
  onOtpVerification: (
    otp: string
  ) => Promise<{ isOnboardingComplete: boolean }>;
}

export interface FormProps {
  currentScreen: 'OTP' | 'PhoneNumber';
  setCurrentScreen: React.Dispatch<React.SetStateAction<'OTP' | 'PhoneNumber'>>;
}
