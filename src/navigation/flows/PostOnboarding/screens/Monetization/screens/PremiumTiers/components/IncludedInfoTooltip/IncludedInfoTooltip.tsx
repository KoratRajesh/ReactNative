import {
  Dimensions,
  LayoutChangeEvent,
  Modal,
  Pressable,
  View,
} from 'react-native';
import { useState } from 'react';
import FastImage from '@d11/react-native-fast-image';
import { Props } from './types';
import { StyledText } from '@components';
import styles from './styles';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const SCREEN_PADDING = 20;
const ARROW_WIDTH = 16;
const HALF_ARROW_WIDTH = ARROW_WIDTH / 2;
const GAP = 44;
const PREFERRED_LEFT_MARGIN = 24;

const IncludedInfoTooltip = ({
  title,
  description,
  isVisible,
  onClose,
  position,
}: Props) => {
  const [layout, setLayout] = useState({ width: 0, height: 0 });
  if (!isVisible) return null;

  const handleLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setLayout({ width, height });
  };

  const isReady = layout.width > 0;
  const targetX = position.x;
  let left = targetX - PREFERRED_LEFT_MARGIN;

  if (left < SCREEN_PADDING) {
    left = SCREEN_PADDING;
  } else if (left + layout.width > SCREEN_WIDTH - SCREEN_PADDING) {
    left = SCREEN_WIDTH - SCREEN_PADDING - layout.width;
  }
  const arrowLeft = targetX - left - HALF_ARROW_WIDTH;
  const top = position.y - layout.height - GAP;

  return (
    <Modal
      transparent
      animationType="fade"
      visible={isVisible}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View
          style={[
            styles.tooltipContainer,
            {
              left,
              top,
              opacity: isReady ? 1 : 0,
            },
          ]}
          onLayout={handleLayout}
        >
          <StyledText variant="b2-b">{title}</StyledText>
          <StyledText variant="c1-m">{description}</StyledText>
          <FastImage
            resizeMode="contain"
            source={require('@images/interventions/tooltip.webp')}
            style={[styles.tooltip, { left: arrowLeft }]}
          />
        </View>
      </View>
    </Modal>
  );
};

export default IncludedInfoTooltip;
