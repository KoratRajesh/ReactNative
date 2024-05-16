import { StyledText } from '@components';
import Tip from '@components/oasis/Tooltip/Tip';
import { colors, dimensions } from '@foundation';

import AnimatedLottieView from 'lottie-react-native';
import { Pressable, View } from 'react-native';

import styles from './styles';
import { Props } from './types';

const MatchTimerModal = ({ onClose, children, listCoordinates }: Props) => {
  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.backgroundWrapper} onPress={onClose} />
      <View style={[styles.innerWrapper, { top: listCoordinates.pageY }]}>
        <View style={styles.chatList}>{children}</View>
        <View style={{}}>
          <View style={styles.topTipWrapper}>
            <Tip
              color={colors._newColors.background.tidalGreen}
              size={dimensions[4.5]}
            />
          </View>
          <View style={styles.tooltip}>
            <AnimatedLottieView
              autoPlay
              loop
              source={require('@lottie/common/timer.json')}
              style={{ height: 44, aspectRatio: 1 }}
            />
            <StyledText style={{ flex: 1 }} variant="b2-m">
              New matches expire in{' '}
              <StyledText
                style={{ color: colors._newColors.primary.yaleBlue }}
                variant="b2-m"
              >
                48 hrs
              </StyledText>{' '}
              if no one sends a message
            </StyledText>
          </View>
        </View>
      </View>
    </View>
  );
};

export default MatchTimerModal;
