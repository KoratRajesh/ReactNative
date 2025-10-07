import { BottomModalRef, Props } from './types';
import { Modal, Pressable, View } from 'react-native';
import React, {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useState,
} from 'react';

import { colors } from '@foundation';
import styles from './styles';

const BottomModal = forwardRef<BottomModalRef, Props>(
  (
    { children, onDismiss, disableOverlayPress, transparent, ...props },
    ref
  ) => {
    const [isVisible, setIsVisible] = useState(false);
    const present = () => {
      setIsVisible(true);
    };
    const dismiss = useCallback(() => {
      if (onDismiss) {
        onDismiss();
      }
      setIsVisible(false);
    }, [onDismiss]);
    useImperativeHandle(
      ref,
      () => ({
        present,
        dismiss,
      }),
      [dismiss]
    );
    const onClose = () => {
      dismiss();
    };
    return (
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={isVisible}
        {...props}
      >
        <View style={styles.wrapper}>
          <Pressable
            disabled={disableOverlayPress}
            style={[
              styles.bgWrapper,
              transparent && { backgroundColor: colors.common.transparent },
            ]}
            onPress={onClose}
          />
          <View style={styles.innerWrapper}>{children}</View>
        </View>
      </Modal>
    );
  }
);

export default React.memo(BottomModal);
