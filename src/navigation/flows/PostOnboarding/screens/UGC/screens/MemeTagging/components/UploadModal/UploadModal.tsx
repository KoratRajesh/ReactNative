import { View } from 'react-native';
import AnimatedLottieView from 'lottie-react-native';

import { colors } from '@foundation';
import { ProgressBar, StyledText } from '@components';

import { Props } from './types';
import styles from './styles';

const UploadModal = ({ progress }: Props) => {
  return (
    <View style={styles.wrapper}>
      <View style={styles.bgWrapper} />
      <View style={styles.innerView}>
        <AnimatedLottieView
          autoPlay
          loop
          source={require('@lottie/common/uploading_.json')}
          style={styles.lottie}
        />
        <View style={{ gap: 8, flexDirection: 'column', flex: 1 }}>
          <StyledText>Publishing to memeverse</StyledText>
          <ProgressBar
            backgroundColor={colors.paleBlue}
            borderColor={colors.transparent}
            color={colors.steelBlue}
            progress={progress}
            variant="xs"
          />
        </View>
      </View>
    </View>
  );
};

export default UploadModal;
