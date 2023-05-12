import { useEffect, useRef, useState } from 'react';
import { OtpFormWithAuthProps } from './types';
import { useAuth, useUpdateUserOnboardedStatus } from '@hooks';
import { shallow } from 'zustand/shallow';
import { Logger } from '@utils';
import OtpForm from '../OtpForm/OtpForm';

const OtpFormWithAuth = ({ onOtpVerification }: OtpFormWithAuthProps) => {
  const [isSigningInFromBackground, setIsSigningInFromBackground] =
    useState<boolean>(false);
  const isSigningInManually = useRef(false);

  const updateOnboardingStatus = useUpdateUserOnboardedStatus();
  const { signInWithUserDetails, listenToFirebaseAuthState } = useAuth(
    (auth) => ({
      signInWithUserDetails: auth.signInWithUserDetails,
      listenToFirebaseAuthState: auth.listenToFirebaseAuthState,
    }),
    shallow
  );

  const signInUserWithOtp = async (otp: string) => {
    try {
      isSigningInManually.current = true;
      const { isOnboardingComplete } = await onOtpVerification(otp);
      updateOnboardingStatus(isOnboardingComplete);
    } catch (error) {
      Logger.error({
        error: new Error('Failed to sign in with number', { cause: error }),
      });
      throw new Error(error);
    } finally {
      isSigningInManually.current = false;
    }
  };

  useEffect(() => {
    const unsubscribe = listenToFirebaseAuthState((userDetails) => {
      if (userDetails) {
        if (!isSigningInManually.current) {
          setIsSigningInFromBackground(true);
        }

        signInWithUserDetails(userDetails)
          .then(({ isOnboardingComplete }) => {
            updateOnboardingStatus(isOnboardingComplete);
          })
          .catch((error) => Logger.error({ error }))
          .finally(() => setIsSigningInFromBackground(false));
      }
    });

    return unsubscribe;
  }, [
    updateOnboardingStatus,
    listenToFirebaseAuthState,
    signInWithUserDetails,
  ]);

  return (
    <OtpForm
      isSigningInFromBackground={isSigningInFromBackground}
      onSubmit={signInUserWithOtp}
    />
  );
};
export default OtpFormWithAuth;
