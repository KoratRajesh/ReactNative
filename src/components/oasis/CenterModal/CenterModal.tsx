import React, {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useState,
} from 'react';
import { Modal, Pressable, View } from 'react-native';

import styles from './styles';
import { CenterModalRef, Props } from './types';

const CenterModal = forwardRef<CenterModalRef, Props>(
  (
    {
      children,
      dismissible = true,
      mainContainerStyle = {},
      onDismiss,
      wrapperStyle = {},
      ...props
    },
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
      if (dismissible) dismiss();
    };
    return (
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={isVisible}
        {...props}
      >
        <View style={[styles.wrapper, mainContainerStyle]}>
          <Pressable style={styles.bgWrapper} onPress={onClose} />
          <View style={[styles.innerWrapper, wrapperStyle]}>{children}</View>
        </View>
      </Modal>
    );
  }
);

export default React.memo(CenterModal);
