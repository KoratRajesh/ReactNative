import { Linking, Pressable, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { ScrollView } from 'react-native-gesture-handler';

import { Divider, Show, StyledText } from '@components';
import { colors } from '@foundation';
import { useAppAssets, useFetchInitData, useInitDataMutation } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';

import styles from './styles';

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

  const renderedPosts = data?.schmoozeInstaDetails.media.map((item, index) => (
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
  ));
  return (
    <View style={styles.wrapper}>
      <View style={styles.postsWrapper}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.storiesWrapper}>
            <FastImage
              style={styles.stories}
              source={{
                uri: 'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/ig_assets/insta-mic.png',
              }}
            />
            <StyledText variant="b2-b">Our{'\n'}Stories</StyledText>
          </View>
          {renderedPosts}
        </ScrollView>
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
  );
};

export default InstagramExploreCard;
