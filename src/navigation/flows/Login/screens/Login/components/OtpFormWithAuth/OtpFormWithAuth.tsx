import { useEffect, useRef, useState } from 'react';
import { OtpFormWithAuthProps } from './types';
import { useAuth } from '@hooks';
import { shallow } from 'zustand/shallow';
import { Logger } from '@utils';
import OtpForm from '../OtpForm/OtpForm';

const OtpFormWithAuth = ({ onOtpVerification }: OtpFormWithAuthProps) => {
  const [isSigningInFromBackground, setIsSigningInFromBackground] =
    useState<boolean>(false);
  const isSigningInManually = useRef(false);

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
      await onOtpVerification(otp);
    } catch (error) {
      Logger.error({
        error: new Error('Failed to sign in with number', { cause: error }),
      });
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
          .catch((error) => Logger.error({ error }))
          .finally(() => setIsSigningInFromBackground(false));
      }
    });

    return unsubscribe;
  }, [listenToFirebaseAuthState, signInWithUserDetails]);

  return (
    <OtpForm
      isSigningInFromBackground={isSigningInFromBackground}
      onSubmit={signInUserWithOtp}
    />
  );
};

export default OtpFormWithAuth;
