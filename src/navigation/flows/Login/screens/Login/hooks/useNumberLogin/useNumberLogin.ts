import { useReducer } from 'react';
import { shallow } from 'zustand/shallow';

import { useAuth } from '@hooks';

import type { Args, Reducer } from './types';

const useNumberLogin = ({ countryCode }: Args) => {
  const { sendOtp, signInWithOtp } = useAuth(
    (auth) => ({
      sendOtp: auth.sendOtpForNumber,
      signInWithOtp: auth.signInWithOtp,
    }),
    shallow
  );

  const [data, dispatch] = useReducer(reducer, {
    number: '',
    confirmation: null,
  });

  const resetProcess = () => dispatch({ type: 'RESET' });
  const resendOtp = async () => {
    if (data.number.length === 0) {
      throw new Error('OTP cannot be sent before the number is submitted');
    }

    await sendOtp({
      countryCode,
      number: data.number,
      isResendAttempt: true,
    });
  };

  const saveNumberAndSendOtp = async (number: string) => {
    const confirmation = await sendOtp({
      number,
      countryCode,
      isResendAttempt: false,
    });

    dispatch({
      number,
      confirmation,
      type: 'SAVE',
    });
  };

  const verifyOtpAndSignIn = async (otp: string) => {
    if (!data.confirmation) {
      throw new Error('OTP cannot be verified before it is sent!');
    }

    return await signInWithOtp(otp, data.confirmation);
  };

  return {
    isNumberSubmitted: !!data.confirmation,
    resendOtp,
    resetProcess,
    saveNumberAndSendOtp,
    verifyOtpAndSignIn,
  };
};

const reducer: Reducer = (state, { type, ...data }) => {
  switch (type) {
    case 'SAVE':
      return { ...state, ...data };
    case 'RESET':
      return { number: '', confirmation: null };
    default:
      return state;
  }
};

export default useNumberLogin;
