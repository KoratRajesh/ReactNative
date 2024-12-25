import { View } from 'react-native';
import styles from './styles';
import AnimatedLottieView from 'lottie-react-native';
import { CrossIcon, IconButton, StyledText } from '@components';
import { colors } from '@foundation';
import { Props } from './types';

const RefreshNudge = ({ onClose }: Props) => {
  return (
    <View style={styles.wrapper}>
      <AnimatedLottieView
        autoPlay
        loop
        source={require('@assets/lottie/common/paymentProccessing.json')}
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
