import { ModalQueueManager } from '@managers/ModalQueueManager';
import React, { useEffect, useRef, useState } from 'react';
import { Modal, ModalProps } from 'react-native';

const ModalWrapper = ({ visible, children, ...props }: ModalProps) => {
  const modalId = useRef(
    `modal-wrapper-${Math.random().toString(36).substr(2, 9)}`
  ).current;
  const [isVisibleInQueue, setIsVisibleInQueue] = useState(false);
  const prevVisible = useRef<boolean | null>(null); // Start with null to detect first render

  useEffect(() => {
    // First render OR visible changed from false to true
    if (visible && (prevVisible.current === null || !prevVisible.current)) {
      console.log('[ModalWrapper] Requesting to present:', modalId);
      // Request to present via queue manager
      ModalQueueManager.requestPresent(modalId, () => {
        console.log('[ModalWrapper] Queue allowed presentation:', modalId);
        setIsVisibleInQueue(true);
      });
    }
    // Visible changed from true to false
    else if (!visible && prevVisible.current === true) {
      console.log('[ModalWrapper] Dismissing:', modalId);
      if (isVisibleInQueue) {
        // Notify manager that this modal is dismissed
        ModalQueueManager.notifyDismiss(modalId);
      }
      setIsVisibleInQueue(false);
    }

    prevVisible.current = visible || null;
  }, [visible, modalId, isVisibleInQueue]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      console.log('[ModalWrapper] Unmounting, cleaning up:', modalId);
      if (isVisibleInQueue) {
        ModalQueueManager.notifyDismiss(modalId);
      }
    };
  }, [modalId, isVisibleInQueue]);

  // Only show the modal when both `visible` prop is true AND queue allows it
  const shouldShow = visible && isVisibleInQueue;

  console.log('[ModalWrapper] Render:', {
    modalId,
    visible,
    isVisibleInQueue,
    shouldShow,
  });

  return (
    <Modal transparent animationType="fade" visible={shouldShow} {...props}>
      {children}
    </Modal>
  );
};

export default React.memo(ModalWrapper);
