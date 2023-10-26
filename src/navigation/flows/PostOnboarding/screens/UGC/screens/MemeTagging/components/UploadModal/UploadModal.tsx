import { View } from 'react-native';
import AnimatedLottieView from 'lottie-react-native';

import { colors } from '@foundation';
import { ProgressBar, StyledText } from '@components';

import { Props } from './types';
import styles from './styles';

const UploadModal = ({ progress }: Props) => {
  return (
    <View style={{ flex: 1 }}>
      <View style={styles.bgWrapper} />
      <View style={styles.wrapper}>
        <AnimatedLottieView
          autoPlay
          loop
          source={require('@lottie/common/upload.json')}
          style={styles.lottie}
        />
        <View style={{ gap: 8, flexDirection: 'column' }}>
          <StyledText>Publishing to memeverse</StyledText>
          <ProgressBar color={colors.steelBlue} progress={progress} />
        </View>
      </View>
    </View>
  );
};

export default UploadModal;
