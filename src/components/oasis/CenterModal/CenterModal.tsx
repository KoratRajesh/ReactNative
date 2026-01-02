import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { Modal, Pressable, View } from 'react-native';

import { ModalQueueManager } from '@managers/ModalQueueManager';
import styles from './styles';
import { CenterModalRef, Props } from './types';

const CenterModal = forwardRef<CenterModalRef, Props>(
  (
    { children, dismissible = true, onDismiss, wrapperStyle = {}, ...props },
    ref
  ) => {
    const [isVisible, setIsVisible] = useState(false);
    // Generate unique ID for this modal instance
    const modalId = useRef(
      `center-modal-${Math.random().toString(36).substr(2, 9)}`
    ).current;

    const present = useCallback(() => {
      // Request to present via queue manager
      ModalQueueManager.requestPresent(modalId, () => {
        setIsVisible(true);
      });
    }, [modalId]);

    const dismiss = useCallback(() => {
      if (onDismiss) {
        onDismiss();
      }
      setIsVisible(false);
      // Notify manager that this modal is dismissed
      ModalQueueManager.notifyDismiss(modalId);
    }, [onDismiss, modalId]);

    useImperativeHandle(
      ref,
      () => ({
        present,
        dismiss,
      }),
      [dismiss, present]
    );

    // Cleanup on unmount
    useEffect(() => {
      return () => {
        ModalQueueManager.notifyDismiss(modalId);
      };
    }, [modalId]);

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
        <View style={styles.wrapper}>
          <Pressable style={styles.bgWrapper} onPress={onClose} />
          <View style={[styles.innerWrapper, wrapperStyle]}>{children}</View>
        </View>
      </Modal>
    );
  }
);

export default React.memo(CenterModal);
