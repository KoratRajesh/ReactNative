import { useEffect, useRef, useState } from 'react';
import { shallow } from 'zustand/shallow';

import OtpForm from '../OtpForm';

import { useAuth } from '@hooks';

import { Logger } from '@utils';

import type { Props } from './types';

const OtpFormWithAuth = ({ onOtpVerification }: Props) => {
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
