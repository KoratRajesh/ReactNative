import React, { useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import BehaviorScoreToast from './';
import { 
  behaviorScoreToast, 
  BehaviorScoreToastState, 
  BehaviorScoreToastConfig 
} from './BehaviorScoreToastManager';

interface BehaviorScoreToastProviderProps {
  children: React.ReactNode;
}

const BehaviorScoreToastProvider: React.FC<BehaviorScoreToastProviderProps> = ({ children }) => {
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
  };

  return (
    <View style={styles.container}>
      {children}
      {toastState.isVisible && toastState.config && (
        <View style={styles.toastContainer}>
          <BehaviorScoreToast
            title={toastState.config.title}
            localImage={toastState.config.localImage || 0}
            remoteImage={toastState.config.remoteImage || ''}
            progress={toastState.config.progress}
            imageIconStyle={toastState.config.imageIconStyle}
            duration={toastState.config.duration}
            increasedBy={toastState.config.increasedBy}
            onDismiss={handleDismiss}
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  toastContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 9999,
  },
});

export default BehaviorScoreToastProvider; 