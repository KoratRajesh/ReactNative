import { useState, useEffect } from 'react';
import { Keyboard, KeyboardEvent, EmitterSubscription } from 'react-native';

/**
 * Hook that returns the height of the keyboard.
 *
 * @returns {number} The height of the keyboard.
 */
const useKeyboard = (): { keyboardHeight: number } => {
  const [keyboardHeight, setKeyboardHeight] = useState<number>(0);

  useEffect(() => {
    console.log('keyboard height is ', keyboardHeight);
    const onKeyboardDidShow = (e: KeyboardEvent): void => {
      setKeyboardHeight(e.endCoordinates.height);
    };

    const onKeyboardDidHide = (): void => {
      setKeyboardHeight(0);
    };

    const showSubscription: EmitterSubscription = Keyboard.addListener(
      'keyboardDidShow',
      onKeyboardDidShow
    );
    const hideSubscription: EmitterSubscription = Keyboard.addListener(
      'keyboardDidHide',
      onKeyboardDidHide
    );
    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { keyboardHeight };
};

export default useKeyboard;
