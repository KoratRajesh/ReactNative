import { HighlightedText } from '@components';
import Tip from '@components/oasis/Tooltip/Tip';
import { colors } from '@foundation';

import AnimatedLottieView from 'lottie-react-native';
import { Pressable, View } from 'react-native';

import styles from './styles';
import { Props } from './types';
import { useFetchInitData } from '@hooks';
import { useMemo } from 'react';

const MatchTimerModal = ({ onClose, children, pageY }: Props) => {
  const { data: config } = useFetchInitData();

  const timeLeft = useMemo(() => {
    return `${config?.newMatchExpiryTimeHours ?? 24} hrs`;
  }, [config?.newMatchExpiryTimeHours]);

  const title = `New matches will expire in ${timeLeft} if no one sends a message`;

  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.backgroundWrapper} onPress={onClose} />
      <View style={[styles.innerWrapper, { top: pageY - 30 }]}>
        <Pressable onPress={onClose}>{children}</Pressable>
        <View style={{}}>
          <View style={styles.topTipWrapper}>
            <Tip
              color={colors.background.tidalGreen}
              size={8}
              tipPosition="down"
            />
          </View>
          <View style={styles.tooltip}>
            <AnimatedLottieView
              autoPlay
              loop
              cacheComposition={false}
              source={require('@lottie/common/timer.json')}
              style={{ height: 40, aspectRatio: 1 }}
            />
            <HighlightedText
              color={colors.primary.yaleBlue}
              colorVariant="b2-m"
              coloredWords={[timeLeft]}
              style={{ flex: 1 }}
              text={title}
              variant="b2-m"
            />
          </View>
        </View>
      </View>
    </View>
  );
};

export default MatchTimerModal;
