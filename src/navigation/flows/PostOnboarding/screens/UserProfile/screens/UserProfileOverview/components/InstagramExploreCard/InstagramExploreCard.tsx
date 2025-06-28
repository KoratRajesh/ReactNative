import { Linking, Pressable, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

import { Divider, Show, StyledText } from '@components';
import { colors } from '@foundation';
import { useAppAssets, useFetchInitData, useInitDataMutation } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { LinearGradient } from 'expo-linear-gradient';
import { useRef, useEffect } from 'react';
import styles from './styles';
import { Animated as RNAnimation, Easing } from 'react-native';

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
    Linking.openURL(igLink);
    AnalyticsManager.logEvent({
      eventType: EventEnum.MyProfileScreen,
      eventName: 'Instagram Post',
      properties: {
        postUrl: igLink,
      },
    });
  };

  const scrollX = useRef(new RNAnimation.Value(0)).current;
  const reels = data?.schmoozeInstaDetails.media ?? [];
  const loopedData = [...reels, ...reels];

  useEffect(() => {
    if (!reels.length) return;
    const animation = RNAnimation.loop(
      RNAnimation.timing(scrollX, {
        toValue: -TOTAL_ITEM_WIDTH * reels.length,
        duration: SCROLL_DURATION,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
      {
        resetBeforeIteration: true,
      }
    );
    
    animation.start();
    return () => {
      animation.stop();
    };
  }, [reels.length, scrollX]);

  return (
    <View style={styles.wrapper}>
      <StyledText style={styles.title} variant="h4">
        Our stories
      </StyledText>
      <View style={styles.insideWrapper}>
        <View style={styles.postsWrapper}>
          <View style={{ overflow: 'hidden' }}>
            <RNAnimation.View
              style={{
                flexDirection: 'row',
                transform: [{ translateX: scrollX }],
              }}
            >
              {loopedData.map((item, index) => (
                <Pressable
                  key={`${item.igLink}-${index}`}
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
                  <Show when={item.type != 'POST'}>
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
              ))}
            </RNAnimation.View>
          </View>
          <View style={styles.leftOverlay} pointerEvents="none">
            <LinearGradient
              colors={OVERLAY}
              end={{ x: 0, y: 0 }}
              locations={[0, 0.15, 0.3, 0.5, 1]}
              start={{ x: 1, y: 0 }}
              style={styles.linearGradient}
              pointerEvents="none"
            />
          </View>
          <View style={styles.rightOverlay} pointerEvents="none">
            <LinearGradient
              colors={OVERLAY}
              end={{ x: 1, y: 0 }}
              locations={[0, 0.15, 0.3, 0.5, 1]}
              start={{ x: 0, y: 0 }}
              style={styles.linearGradient}
              pointerEvents="none"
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
