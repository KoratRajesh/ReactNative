import * as Haptics from 'expo-haptics';

import AnimatedLottieView from 'lottie-react-native';
import FastImage from '@d11/react-native-fast-image';
import { PostOnboardingNavigationProp } from '@navigation/flows/PostOnboarding/types';
import { Props } from './types';
import { QueryKeyGenerator } from '@utils';
import { StyledText } from '@components';
import { SwipeableContentQueryData } from '@hooks/memeData/useSwipeableContent';
import { View } from 'react-native';
import styles from './styles';
import { useNavigation } from '@react-navigation/native';
import { useQueryClient } from '@providers';
import { useSwipeContentMutation } from '@hooks';

const PersonalityInsightsIntroCard = ({ isFirst }: Props) => {
  const navigation = useNavigation<PostOnboardingNavigationProp>();

  const queryClient = useQueryClient();
  const { mutate } = useSwipeContentMutation({});
  const onAnimationFinish = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    navigation.navigate('MemePersonalityInsights', {
      screen: 'PersonalityFTU',
    });
    const data = queryClient.getQueryData<SwipeableContentQueryData>(
      QueryKeyGenerator.SwipeableMemes()
    );
    const memeCard = data?.list[0];
    mutate({
      action: 'right',
      bucket: memeCard?.bucket ?? '',
      isPromoItem: false,
      memeId: memeCard?.id ?? -18,
      screenTime: 3,
      meta: '',
      tags: [],
    });
  };

  return (
    <View style={styles.mainWrapper}>
      <View style={styles.wrapper}>
        <FastImage
          source={require('@images/meme-personality-insights/pi_card_bg.webp')}
          style={styles.bgImage}
        />
        <View style={styles.contentWrapper}>
          <StyledText style={styles.title} variant="b-ultra">
            Meme science at work, decoding your personality...
          </StyledText>
          <AnimatedLottieView
            autoPlay={isFirst}
            cacheComposition={false}
            loop={false}
            source={require('@lottie/personality-insights/countdown.json')}
            style={styles.lottie}
            onAnimationFinish={onAnimationFinish}
          />
        </View>
      </View>
    </View>
  );
};

export default PersonalityInsightsIntroCard;
