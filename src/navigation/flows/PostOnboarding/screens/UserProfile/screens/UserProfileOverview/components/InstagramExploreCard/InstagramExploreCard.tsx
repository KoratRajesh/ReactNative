import { Linking, Pressable, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { ScrollView } from 'react-native-gesture-handler';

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
];
const ITEM_WIDTH = 120;
const GAP = 12;
const TOTAL_ITEM_WIDTH = ITEM_WIDTH + GAP;
const SCROLL_DURATION = 30000;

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
  const scrollViewRef = useRef<ScrollView>(null);
  const reels = data?.schmoozeInstaDetails.media;
  const loopedData = [...reels, ...reels];

  useEffect(() => {
    if (!reels.length) return;
    let isUnmounted = false;

    const animateScroll = () => {
      scrollX.setValue(0);
      RNAnimation.timing(scrollX, {
        toValue: TOTAL_ITEM_WIDTH * reels.length,
        duration: SCROLL_DURATION,
        easing: Easing.linear,
        useNativeDriver: false,
      }).start(() => {
        if (!isUnmounted) {
          animateScroll();
        }
      });
    };

    const listenerId = scrollX.addListener(({ value }) => {
      scrollViewRef.current?.scrollTo({
        x: value,
        animated: false,
      });
    });

    animateScroll();

    return () => {
      isUnmounted = true;
      scrollX.removeListener(listenerId);
      scrollX.stopAnimation();
    };
  }, [reels.length, scrollX]);

  return (
    <View style={styles.wrapper}>
      <StyledText style={styles.title} variant="h4">
        Our stories
      </StyledText>
      <View style={styles.insideWrapper}>
        <View style={styles.postsWrapper}>
          <ScrollView
            ref={scrollViewRef}
            horizontal
            scrollEnabled={false}
            showsHorizontalScrollIndicator={false}
          >
            {loopedData.map((item, index) => (
              <Pressable
                key={item.igLink}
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
          </ScrollView>
          <View style={styles.leftOverlay}>
            <LinearGradient
              colors={OVERLAY}
              end={{ x: 0, y: 0 }}
              locations={[0, 0.15, 0.3, 0.5, 1]}
              start={{ x: 1, y: 0 }}
              style={styles.linearGradient}
            />
          </View>
          <View style={styles.rightOverlay}>
            <LinearGradient
              colors={OVERLAY}
              end={{ x: 1, y: 0 }}
              locations={[0, 0.15, 0.3, 0.5, 1]}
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
