import AnimatedLottieView from 'lottie-react-native';
import { Modal, View } from 'react-native';
import type { Props } from './types';
import styles from './styles';
import { forwardRef } from 'react';

const LoaderModal = forwardRef<AnimatedLottieView, Props>(
  ({ isModalVisible, onShow }, ref) => {
    return (
      <Modal
        transparent
        animationType="fade"
        visible={isModalVisible}
        onDismiss={() => console.log('asdsadsd')}
        onShow={onShow}
      >
        <View style={styles.wrapper}>
          <View style={styles.backgroundWrapper} />

          <AnimatedLottieView
            ref={ref}
            loop
            source={require('@lottie/common/loader.json')}
            style={styles.lottie}
          />
        </View>
      </Modal>
    );
  }
);

export default LoaderModal;
