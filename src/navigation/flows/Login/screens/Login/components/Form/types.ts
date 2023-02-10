export interface OtpFormWithAuthProps {
  onOtpVerification: (
    otp: string
  ) => Promise<{ isOnboardingComplete: boolean }>;
}
