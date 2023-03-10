import { createContext, useCallback, useReducer } from 'react';
import Animated, { SlideInUp, SlideOutUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';

import toastReducer from './toastReducer';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props, UnregisteredToastData } from './types';

const ToastQueueInsertHandlerContext = createContext<
  ((data: UnregisteredToastData) => void) | null
>(null);

const TOAST_VISIBILITY_DURATION = 5000;
const TOAST_ENTRY_DAMPING = 16;
const TOAST_EXIT_DURATION = 500;

const ToastProvider = ({ children, toastComponent: ToastComponent }: Props) => {
  const [toastQueue, dispatch] = useReducer(toastReducer, []);
  const addToQueue = useCallback((data: UnregisteredToastData) => {
    dispatch({
      data,
      type: 'ENQUE',
    });
  }, []);

  const latestToastData = toastQueue[0];
  const removeAfterRender = () => {
    const feedbackType =
      latestToastData.type === 'warning'
        ? Haptics.ImpactFeedbackStyle.Heavy
        : Haptics.ImpactFeedbackStyle.Medium;
    Haptics.impactAsync(feedbackType);

    if (latestToastData) {
      setTimeout(() => {
        dispatch({ type: 'DEQUE', toastId: latestToastData.id });
      }, TOAST_VISIBILITY_DURATION);
    }
  };

  const { top } = useSafeAreaInsets();
  const wrapperStyle = { top: top + dimensions[2] };

  const renderedToast =
    toastQueue.length > 0 ? (
      <Animated.View
        key={latestToastData.label}
        ref={removeAfterRender}
        entering={SlideInUp.springify().damping(TOAST_ENTRY_DAMPING)}
        exiting={SlideOutUp.duration(TOAST_EXIT_DURATION)}
        style={[styles.wrapper, wrapperStyle]}
      >
        <ToastComponent
          label={latestToastData.label}
          type={latestToastData.type}
        />
      </Animated.View>
    ) : null;

  return (
    <ToastQueueInsertHandlerContext.Provider value={addToQueue}>
      {renderedToast}
      {children}
    </ToastQueueInsertHandlerContext.Provider>
  );
};

export default ToastProvider;
export { ToastQueueInsertHandlerContext };
