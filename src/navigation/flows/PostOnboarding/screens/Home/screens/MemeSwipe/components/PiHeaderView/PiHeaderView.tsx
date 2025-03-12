import { Pressable } from 'react-native';
import FastImage from 'react-native-fast-image';
import { PostOnboardingNavigationProp } from '@navigation/flows/PostOnboarding/types';
import { StyledText } from '@components';
import styles from './styles';
import { useNavigation } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';

const PiHeaderView = () => {
  const navigation = useNavigation<PostOnboardingNavigationProp>();
  const onAnimationFinish = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    navigation.navigate('MemePersonalityInsights', {
      screen: 'PersonalityInsightsHome',
    });
  };

  return (
    <Pressable style={styles.wrapper} onPress={onAnimationFinish}>
      <StyledText style={styles.title} variant="b2-m">
        See your personality insight here
      </StyledText>
      <FastImage
        resizeMode="contain"
        source={require('@images/meme-personality-insights/g3.webp')}
        style={styles.bgImage}
      />
    </Pressable>
  );
};

export default PiHeaderView;
