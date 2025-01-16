import { HighlightedText } from '@components';
import Tip from '@components/oasis/Tooltip/Tip';
import { colors } from '@foundation';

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
              color={colors.background.tidalGreen}
              size={12}
              tipPosition="down"
            />
          </View>
          <View style={styles.tooltip}>
            <AnimatedLottieView
              autoPlay
              loop
              cacheComposition={false}
              source={require('@lottie/common/timer.json')}
              style={{ height: 44, aspectRatio: 1 }}
            />
            <HighlightedText
              color={colors.primary.yaleBlue}
              colorVariant="b2-m"
              coloredWords={['48 hrs']}
              style={{ flex: 1 }}
              text="New matches expire in 48 hrs if no one sends a message"
              variant="b2-m"
            />
          </View>
        </View>
      </View>
    </View>
  );
};

export default MatchTimerModal;
