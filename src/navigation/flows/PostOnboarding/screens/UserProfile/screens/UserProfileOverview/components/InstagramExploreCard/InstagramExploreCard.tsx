import { Linking, Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { FlatList } from 'react-native-gesture-handler';

import { Divider, Show, StyledText } from '@components';
import { newColors } from '@foundation';
import { useFetchInitData, useInitDataMutation } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';

import styles from './styles';

const InstagramExploreCard = () => {
  const { data } = useFetchInitData();
  const { mutate } = useInitDataMutation();

  const onPressFollow = () => {
    mutate({ clickedInstagramFollow: true });
    AnalyticsManager.logEvent({
      eventType: EventEnum.MyProfileScreen,
      eventName: 'Follow on Instagram - Top Button',
    });
    Linking.openURL('https://www.instagram.com/schmooze.or.snooze');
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

  const renderCarouselItem = ({ item }) => {
    return (
      <Pressable
        style={styles.imageWrapper}
        onPress={() => onPressPost(item.igLink)}
      >
        <FastImage source={{ uri: item.url }} style={styles.image} />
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
    );
  };
  return (
    <View style={styles.wrapper}>
      <View style={styles.postsWrapper}>
        <View style={styles.storiesWrapper}>
          <FastImage
            style={styles.stories}
            source={{
              uri: 'https://vormir.schmooze.tech/app-assets/other/Schmooze_stories.png',
            }}
          />
          <StyledText variant="b2-b">Schmooze{'\n'}Stories</StyledText>
        </View>
        <FlatList
          horizontal
          data={data?.schmoozeInstaDetails.media}
          renderItem={renderCarouselItem}
          showsHorizontalScrollIndicator={false}
        />
      </View>
      <Divider color={newColors.divider.dividerWhiteDiv} />
      <Pressable style={styles.footer} onPress={onPressFollow}>
        <FastImage
          source={require('@images/user-profile/insta.webp')}
          style={styles.instaIcon}
        />
        <StyledText
          style={{ color: newColors.primary.primaryYaleBlue }}
          variant="b2-m"
        >
          Follow {data?.schmoozeInstaDetails.followerCount}
        </StyledText>
      </Pressable>
    </View>
  );
};

export default InstagramExploreCard;
