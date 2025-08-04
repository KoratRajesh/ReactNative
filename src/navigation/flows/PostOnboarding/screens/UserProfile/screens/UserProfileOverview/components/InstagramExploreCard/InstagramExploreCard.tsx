import { Linking, Pressable, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { Divider, Show, StyledText } from '@components';
import { colors } from '@foundation';
import { useAppAssets, useFetchInitData, useInitDataMutation } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect } from 'react';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  cancelAnimation,
  Easing,
} from 'react-native-reanimated';
import styles from './styles';

const OVERLAY = [
  'rgba(256, 256, 256, 0)',
  'rgba(256, 256, 256, 0.32)',
  'rgba(256, 256, 256, 0.84)',
  'rgba(256, 256, 256, 1)',
  'rgba(256, 256, 256, 1)',
] as const;
const ITEM_WIDTH = 80;
const GAP = 12;
const TOTAL_ITEM_WIDTH = ITEM_WIDTH + GAP;
const SCROLL_DURATION = 15000;

const InstagramExploreCard = () => {
  const { data } = useFetchInitData();
  const { mutate } = useInitDataMutation();

  const { data: metaLinks } = useAppAssets({ select: (data) => data.meta });
  const onPressFollow = () => {
    mutate({ clickedInstagramFollow: true });
    AnalyticsManager.logEvent({
      eventType: EventEnum.MyProfileScreen,
      eventName: 'Follow on Instagram - Top Button',
    });
    Linking.openURL(metaLinks?.schmoozeSocials.instagram ?? '');
  };

  const onPressPost = (igLink: string) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MyProfileScreen,
      eventName: 'Instagram Post',
      properties: {
        postUrl: igLink,
      },
    });
    Linking.openURL(igLink);
  };

  const scrollX = useSharedValue(0);
  const reels = data?.schmoozeInstaDetails.media ?? [];
  const loopedData = [...reels, ...reels];

  useEffect(() => {
    if (!reels.length) return;
    scrollX.value = withRepeat(
      withTiming(-TOTAL_ITEM_WIDTH * reels.length, {
        duration: SCROLL_DURATION,
        easing: Easing.linear,
      }),
      -1,
      false
    );
    return () => {
      cancelAnimation(scrollX);
    };
  }, [reels.length, scrollX]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: scrollX.value }],
  }));

  return (
    <View style={styles.wrapper}>
      <StyledText style={styles.title} variant="h4">
        Our stories
      </StyledText>
      <View style={styles.insideWrapper}>
        <View style={styles.postsWrapper}>
          <View style={{ overflow: 'hidden' }}>
            <Animated.View style={[{ flexDirection: 'row' }, animatedStyle]}>
              {loopedData.map((item, index) => {
                const key = `${item.igLink}-${index}`;
                return (
                  <Pressable
                    key={key}
                    style={styles.imageWrapper}
                    onPress={() => onPressPost(item.igLink)}
                  >
                    <FastImage
                      source={{ uri: item.url }}
                      style={[
                        styles.image,
                        index === data.schmoozeInstaDetails.media.length - 1
                          ? styles.lastImageStyles
                          : null,
                      ]}
                    />
                    <Show when={item.type !== 'POST'}>
                      <FastImage
                        style={styles.icon}
                        source={
                          item.type === 'CAROUSEL_ALBUM'
                            ? require('@images/common/carousel-icon.webp')
                            : require('@images/common/reel-icon.webp')
                        }
                      />
                    </Show>
                  </Pressable>
                );
              })}
            </Animated.View>
          </View>
          <View pointerEvents="none" style={styles.leftOverlay}>
            <LinearGradient
              colors={OVERLAY}
              end={{ x: 0, y: 0 }}
              locations={[0, 0.15, 0.3, 0.5, 1]}
              pointerEvents="none"
              start={{ x: 1, y: 0 }}
              style={styles.linearGradient}
            />
          </View>
          <View pointerEvents="none" style={styles.rightOverlay}>
            <LinearGradient
              colors={OVERLAY}
              end={{ x: 1, y: 0 }}
              locations={[0, 0.15, 0.3, 0.5, 1]}
              pointerEvents="none"
              start={{ x: 0, y: 0 }}
              style={styles.linearGradient}
            />
          </View>
        </View>
        <Divider color={colors.divider.dividerWhiteDiv} />
        <Pressable style={styles.footer} onPress={onPressFollow}>
          <FastImage
            source={require('@images/user-profile/insta-icon.webp')}
            style={styles.instaIcon}
          />
          <StyledText style={{ color: colors.primary.yaleBlue }}>
            Follow{' '}
            <StyledText style={{ color: colors.typography.blueDisabled_2 }}>
              {data?.schmoozeInstaDetails.followerCount}
            </StyledText>
          </StyledText>
        </Pressable>
      </View>
    </View>
  );
};

export default InstagramExploreCard;
