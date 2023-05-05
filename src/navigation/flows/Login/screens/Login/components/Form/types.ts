export interface FormProps {
  currentScreen: 'OTP' | 'PhoneNumber';
  setCurrentScreen: React.Dispatch<React.SetStateAction<'OTP' | 'PhoneNumber'>>;
}
