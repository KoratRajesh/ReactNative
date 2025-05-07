import { PrimaryButton, StyledText } from '@components';
import { LinearGradient } from 'expo-linear-gradient';
// import AnimatedLottieView from 'lottie-react-native';
import { View } from 'react-native';
import styles from './styles';
import { Props } from './types';

const MatchRecFeedbackSheet = ({ userName }: Props) => {
  const onPressHelpUsKnowType = () => {};

  return (
    <View style={styles.wrapper}>
      {/* <AnimatedLottieView
        autoPlay
        loop
        cacheComposition={false}
        source={require('@lottie/profile-verification/get-verified.json')}
        style={{
          height: dimensions[20],
          width: dimensions[20],
        }}
      /> */}
      <View style={styles.topViewWrap}>
        <LinearGradient
          colors={['#138B92', '#064857']}
          locations={[0, 1]}
          style={styles.gradientBg}
        />
      </View>
      <StyledText variant="h2">{`What did you like about ${userName}?`}</StyledText>
      <StyledText>{`Your answer is private, and helps us show you more profiles that match your vibe.`}</StyledText>
      <PrimaryButton
        label="Help us know your type"
        onPress={onPressHelpUsKnowType}
      />
      <StyledText variant="b2-m">{`Sanchit won’t see your response.`}</StyledText>
    </View>
  );
};

export default MatchRecFeedbackSheet;
