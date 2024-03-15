import { forwardRef, useImperativeHandle, useState } from 'react';
import { Modal, Pressable, View } from 'react-native';
import styles from './styles';
import { BottomModalRef, Props } from './types';

const BottomModal = forwardRef<BottomModalRef, Props>(
  ({ children, ...props }, ref) => {
    const [isVisible, setIsVisible] = useState(false);
    const present = () => {
      setIsVisible(true);
    };
    const dismiss = () => {
      setIsVisible(false);
    };
    useImperativeHandle(
      ref,
      () => ({
        present,
        dismiss,
      }),
      []
    );
    const onClose = () => {
      dismiss();
    };
    return (
      <Modal transparent animationType="fade" visible={isVisible} {...props}>
        <View style={styles.wrapper}>
          <Pressable style={styles.bgWrapper} onPress={onClose} />
          <View style={styles.innerWrapper}>{children}</View>
        </View>
      </Modal>
    );
  }
);

export default BottomModal;
