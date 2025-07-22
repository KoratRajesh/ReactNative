import { forwardRef, useCallback, useImperativeHandle, useState } from 'react';
import { Modal, Pressable, View } from 'react-native';

import styles from './styles';
import { BottomModalRef, Props } from './types';

const BottomModal = forwardRef<BottomModalRef, Props>(
  ({ children, onDismiss, wrapperStyle, innerWrapperStyle, ...props }, ref) => {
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
        <View style={[styles.wrapper, wrapperStyle || {}]}>
          <Pressable style={styles.bgWrapper} onPress={onClose} />
          <View style={[styles.innerWrapper, innerWrapperStyle || {}]}>{children}</View>
        </View>
      </Modal>
    );
  }
);

export default BottomModal;
