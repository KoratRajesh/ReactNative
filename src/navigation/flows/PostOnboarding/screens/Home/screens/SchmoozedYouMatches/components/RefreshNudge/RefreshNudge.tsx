import { View } from 'react-native';
import AnimatedLottieView from 'lottie-react-native';
import { CrossIcon, IconButton, StyledText } from '@components';
import { colors } from '@foundation';

import { Props } from './types';
import styles from './styles';

const RefreshNudge = ({ onClose }: Props) => {
  return (
    <View style={styles.wrapper}>
      <AnimatedLottieView
        autoPlay
        loop
        resizeMode="cover"
        source={require('@assets/lottie/match-recommendation/sy-timer.json')}
        style={styles.clock}
      />
      <StyledText style={styles.text} variant="b2-m">
        {`Like someone you see👇🏼? Schmooze 'em now before your likes refresh`}
      </StyledText>
      <IconButton
        icon={<CrossIcon color={colors.common.white} size={12} />}
        size="sm"
        onPress={onClose}
      />
    </View>
  );
};

export default RefreshNudge;
