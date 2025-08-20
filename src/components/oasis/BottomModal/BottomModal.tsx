import { forwardRef, useCallback, useImperativeHandle, useState } from 'react';
import { Modal, Pressable, View } from 'react-native';

import styles from './styles';
import { BottomModalRef, Props } from './types';

const BottomModal = forwardRef<BottomModalRef, Props>(
  ({ children, onDismiss, ...props }, ref) => {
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
      console.log(">>here")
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
          <Pressable style={styles.bgWrapper} onPress={onClose} />
          <View style={styles.innerWrapper}>{children}</View>
        </View>
      </Modal>
    );
  }
);

export default BottomModal;
