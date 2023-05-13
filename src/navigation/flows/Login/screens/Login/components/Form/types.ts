export interface OtpFormWithAuthProps {
  onOtpVerification: (otp: string) => Promise<void>;
}
