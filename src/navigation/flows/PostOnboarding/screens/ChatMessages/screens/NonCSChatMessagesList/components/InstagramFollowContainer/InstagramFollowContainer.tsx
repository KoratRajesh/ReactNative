import { StyledText } from '@components';
import { colors } from '@foundation';
import { useAppAssets, useFetchInitData } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { Linking } from 'react-native';
import { Pressable, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import styles from './styles';
const InstagramFollowContainer = () => {
  const { data: metaLinks } = useAppAssets({ select: (data) => data.meta });
  const onPressFollow = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.InstagramFollowWidget,
      eventName: 'Follow Button',
    });
    Linking.openURL(metaLinks?.schmoozeSocials.instagram ?? '');
  };

  const { data: count } = useFetchInitData({
    select: (data) => data.schmoozeInstaFollowerCount,
  });

  // src/assets/images/meme-swipe-screen/instagram.webp
  return (
    <Pressable style={styles.wrapper} onPress={onPressFollow}>
      <FastImage
        source={require('@images/meme-swipe-screen/instagram.webp')}
        style={styles.imageWrapper}
      />
      <View style={styles.innerWrapper}>
        <View style={{ gap: 4 }}>
          <StyledText
            style={{ color: colors.typography.vampireBlack }}
            variant="h4"
          >
            Follow us for more
          </StyledText>
          <StyledText style={{ color: colors.typography.onyx }} variant="b2-m">
            @schmooze.or.snooze
          </StyledText>
        </View>
        <Pressable style={styles.followButton} onPress={onPressFollow}>
          <StyledText style={{ color: colors.common.white }} variant="b2-m">
            Follow
          </StyledText>
          <StyledText
            style={{ color: colors.typography.blueDisabled }}
            variant="b2"
          >
            {count}
          </StyledText>
        </Pressable>
      </View>
    </Pressable>
  );
};

export default InstagramFollowContainer;
