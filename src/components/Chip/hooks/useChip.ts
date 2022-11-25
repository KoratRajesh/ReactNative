import { useEffect, useState } from 'react';

const useChip = (isSelected: boolean) => {
  /**
   * Value for the `isSelected` prop may or may not be supplied by the parent component.
   * In case it is provided, set the `isChipSelected` in `buttonState` to that value. The
   * The value of `isSelected` will be synchronized with `isChipSelected` using the
   * `useEffect` hook.
   */
  const [buttonState, setButtonState] = useState({
    isChipSelected: isSelected ?? false,
    isPressed: false,
  });

  useEffect(() => {
    setButtonState((state) => {
      const hasValue = isSelected === true || isSelected === false;
      if (!hasValue || isSelected === state.isChipSelected) {
        return state;
      }

      return { ...state, isChipSelected: isSelected };
    });
  }, [isSelected]);

  /**
   * On "Press In", the state of chip does not change. It will only change when the chip
   * is released ("Press Out" event).
   */
  const onPressIn = (callback?: (isChipSelected: boolean) => void) => {
    setButtonState((state) => {
      if (callback) {
        callback(state.isChipSelected);
      }

      return { ...state, isPressed: true };
    });
  };

  /** Chip state toggles during this event. */
  const onPressOut = (callback?: (isChipSelected: boolean) => void) => {
    setButtonState(({ isChipSelected }) => {
      if (callback) {
        callback(!isChipSelected);
      }
      return { isChipSelected: !isChipSelected, isPressed: false };
    });
  };

  return {
    isChipSelected: buttonState.isChipSelected,
    isPressed: buttonState.isPressed,
    onPressIn,
    onPressOut,
  };
};

export { useChip };
