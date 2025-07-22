import React, { useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import BehaviorScoreToast from './';
import {
  behaviorScoreToast,
  BehaviorScoreToastState,
} from './BehaviorScoreToastManager';

interface BehaviorScoreToastProviderProps {
  children: React.ReactNode;
}

const BehaviorScoreToastProvider: React.FC<BehaviorScoreToastProviderProps> = ({
  children,
}) => {
  const [toastState, setToastState] = useState<BehaviorScoreToastState>({
    isVisible: false,
  });

  useEffect(() => {
    const unsubscribe = behaviorScoreToast.subscribe((state) => {
      setToastState(state);
    });

    return unsubscribe;
  }, []);

  const handleDismiss = () => {
    behaviorScoreToast.hide();
    toastState.config?.onDismiss();
  };

  return (
    <View style={styles.container}>
      {children}
      {toastState.isVisible && toastState.config ? (
        <View style={styles.toastContainer}>
          <BehaviorScoreToast
            duration={toastState.config.duration}
            highlightedWords={toastState.config.highlightedWords}
            imageIconStyle={toastState.config.imageIconStyle}
            increasedBy={toastState.config.increasedBy}
            isAnimationEnabled={toastState.config.isAnimationEnabled}
            localImage={toastState.config.localImage || 0}
            progress={toastState.config.progress}
            remoteImage={toastState.config.remoteImage || ''}
            title={toastState.config.title}
            onDismiss={handleDismiss}
            onTapToast={toastState.config.onTapToast}
          />
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  toastContainer: {
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
    zIndex: 9999,
  },
});

export default BehaviorScoreToastProvider;
