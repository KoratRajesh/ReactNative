import { useReducer } from 'react';
import auth from '@react-native-firebase/auth';

import { Args, Reducer } from './types';

const useNumberLogin = ({ countryCode }: Args) => {
  const [data, dispatch] = useReducer(reducer, {
    number: '',
    confirmation: null,
  });

  const sendOtp = async (number: string, isResend?: boolean) => {
    const confirmation = await auth().signInWithPhoneNumber(
      `${countryCode} ${number}`,
      isResend
    );

    dispatch({ type: 'SAVE', confirmation, number });
  };

  const verifyOtp = async (otp: string) => {
    if (!data.confirmation) {
      throw new Error('Cannot verify OTP before it is sent.');
    }

    const credential = await data.confirmation.confirm(otp);
    if (!credential) {
      throw new Error('Could not obtain credential for the user.');
    }

    return credential.user;
  };

  const resendOtp = () => sendOtp(data.number, true);
  const resetProcess = () => dispatch({ type: 'RESET' });

  return {
    data,
    sendOtp,
    resendOtp,
    verifyOtp,
    resetProcess,
  };
};

const reducer: Reducer = (state, { type, ...data }) => {
  switch (type) {
    case 'SAVE':
    case 'SAVE_NUMBER':
    case 'SAVE_CONFIRMATION':
      return { ...state, ...data };
    case 'RESET':
      return { number: '', confirmation: null };
    default:
      return state;
  }
};

export default useNumberLogin;
