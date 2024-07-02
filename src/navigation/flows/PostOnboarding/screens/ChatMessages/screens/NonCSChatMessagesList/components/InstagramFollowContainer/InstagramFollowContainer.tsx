import { StyledText } from '@components';
import { colors } from '@foundation';
import { useAppAssets, useFetchInitData } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { Linking } from 'react-native';
import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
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
      <View
        style={{
          gap: 4,
        }}
      >
        <StyledText
          variant="h4"
          style={{
            color: colors.typography.vampireBlack,
          }}
        >
          Follow us for more
        </StyledText>
        <StyledText
          variant="b2-m"
          style={{
            color: colors.typography.onyx,
          }}
        >
          @schmooze.or.snooze
        </StyledText>
      </View>
      <View
        style={{
          flex: 1,
        }}
      />
      <Pressable style={styles.followButton} onPress={onPressFollow}>
        <StyledText
          variant="b2-m"
          style={{
            color: colors.common.white,
          }}
        >
          Follow
        </StyledText>
        <StyledText
          style={{ color: colors.typography.blueDisabled }}
          variant="b2"
        >
          {count}
        </StyledText>
      </Pressable>
    </Pressable>
  );
};

export default InstagramFollowContainer;
