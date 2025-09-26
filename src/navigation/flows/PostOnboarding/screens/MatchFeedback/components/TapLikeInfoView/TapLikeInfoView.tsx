import { StyledText } from '@components';
import { Pressable, View } from 'react-native';
import styles from './styles';
import AnimatedLottieView from 'lottie-react-native';
import { Props } from './types';

const TapLikeInfoView = ({ name, onPress }: Props) => {
  const headerInfo = `Tap ‘like’ to let us know what made ${name} stand out`;
  const bottomInfoLine = `${name} won’t see your response`;
  return (
    <Pressable style={styles.headerInfoWrap} onPress={onPress}>
      <AnimatedLottieView
        autoPlay
        loop
        cacheComposition={false}
        source={require('@lottie/match-recommendation/like-button.json')}
        style={styles.likeLottie}
      />
      <View style={styles.innerInfoWrap}>
        <StyledText style={styles.infoTitleText}>{headerInfo}</StyledText>
        <StyledText style={styles.infoSubTitleText} variant="b2-m">
          {bottomInfoLine}
        </StyledText>
      </View>
    </Pressable>
  );
};

export default TapLikeInfoView;
