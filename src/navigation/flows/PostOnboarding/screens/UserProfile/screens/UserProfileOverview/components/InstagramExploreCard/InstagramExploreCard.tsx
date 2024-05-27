import { Show, StyledText } from '@components';
import { colors } from '@foundation';
import { useAppAssets, useFetchInitData, useInitDataMutation } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { Dimensions, Linking, Pressable, StyleSheet } from 'react-native';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { FlatList } from 'react-native-gesture-handler';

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

  const renderCarouselItem = ({ item }) => {
    const onPressPost = () => {
      Linking.openURL(item.igLink);
      AnalyticsManager.logEvent({
        eventType: EventEnum.MyProfileScreen,
        eventName: 'Instagram Post',
        properties: {
          postUrl: item.igLink,
        },
      });
    };
    return (
      <Pressable style={styles.imageWrapper} onPress={onPressPost}>
        <FastImage
          source={{
            uri: item.url,
          }}
          style={{
            flex: 1,
          }}
        />
        <Show when={item.type != 'POST'}>
          <FastImage
            source={
              item.type === 'CAROUSEL_ALBUM'
                ? require('@images/common/carousel-icon.webp')
                : require('@images/common/reel-icon.webp')
            }
            style={{
              height: 24,
              width: 24,
              position: 'absolute',
              right: 4,
              top: 4,
            }}
          />
        </Show>
      </Pressable>
    );
  };

  return (
    <View
      style={{
        // padding: 16,
        paddingBottom: 16,
        width: Dimensions.get('screen').width - 40,
        backgroundColor: colors.paleBlue,
        left: 20,
        borderRadius: 20,
        gap: 0,
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          flex: 1,
          padding: 16,
          alignItems: 'center',
          gap: 12,
        }}
      >
        <FastImage
          source={require('@images/Onboarding/Instagram-square.webp')}
          style={styles.instagramImageWrapper}
        />
        <StyledText variant="h4">Schmooze stories</StyledText>
        <View
          style={{
            flex: 1,
          }}
        />
        <Pressable style={styles.followButton} onPress={onPressFollow}>
          <StyledText
            variant="b2-m"
            style={{
              color: colors.white,
            }}
          >
            Follow
          </StyledText>
          <StyledText style={{ color: BUTTON_TEXT_COLOR }} variant="b2">
            {data?.schmoozeInstaDetails.followerCount}
          </StyledText>
        </Pressable>
      </View>
      <FlatList
        horizontal
        data={data?.schmoozeInstaDetails.media}
        renderItem={renderCarouselItem}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          paddingLeft: 16,
          paddingRight: 8,
        }}
      />
    </View>
  );
};
const BUTTON_BG_COLOR = '#0D476E';
const BUTTON_TEXT_COLOR = '#6FA1C3';
const styles = StyleSheet.create({
  followButton: {
    backgroundColor: BUTTON_BG_COLOR,
    borderRadius: 8,
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 4,
    position: 'relative',
  },

  imageWrapper: {
    borderRadius: 8,
    height: 120,
    marginRight: 8,
    overflow: 'hidden',
    width: 120,
  },
  instagramImageWrapper: {
    height: 24,
    width: 24,
  },
});

export default InstagramExploreCard;
