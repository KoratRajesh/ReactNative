import { forwardRef } from 'react';
import { Modal } from 'react-native';
import { AnimatedModalRef, Props } from './types';

const AnimatedModal = forwardRef<AnimatedModalRef, Props>(
  ({ children, ...props }, ref) => {
    return (
      <Modal ref={ref} {...props}>
        {children}
      </Modal>
    );
  }
);

export default AnimatedModal;
