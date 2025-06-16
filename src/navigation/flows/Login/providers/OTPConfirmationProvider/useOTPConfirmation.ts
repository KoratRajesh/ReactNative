import { useContext } from 'react';

import {
  OTPConfirmationSetterContext,
  OTPConfirmationValueContext,
} from './OTPConfirmationProvider';

const useOTPConfirmationValue = () => {
  const confirmationValue = useContext(OTPConfirmationValueContext);
  return confirmationValue;
};

const useOTPConfirmationSetter = () => {
  const setConfirmationValue = useContext(OTPConfirmationSetterContext);
  if (!setConfirmationValue) {
    throw new Error(
      'useOTPConfirmationSetter must be used within an OTPConfirmationProvider sub-tree.'
    );
  }

  return setConfirmationValue;
};

const useOTPConfirmation = () => {
  const confirmationValue = useContext(OTPConfirmationValueContext);
  const setConfirmationValue = useContext(OTPConfirmationSetterContext);
  if (!setConfirmationValue) {
    throw new Error(
      'useOTPConfirmation must be used within an OTPConfirmationProvider sub-tree.'
    );
  }

  return [confirmationValue, setConfirmationValue] as const;
};

export default useOTPConfirmation;
export { useOTPConfirmationValue, useOTPConfirmationSetter };
