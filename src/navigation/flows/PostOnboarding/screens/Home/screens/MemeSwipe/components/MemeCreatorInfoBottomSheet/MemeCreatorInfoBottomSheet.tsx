import { LinkIcon, Show, StyledText } from '@components';
import { Linking, Pressable, View } from 'react-native';
import { styles } from './styles';
import { LinearGradient } from 'expo-linear-gradient';
import FastImage from '@d11/react-native-fast-image';
import { colors } from '@foundation';
import { Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';

const gradientColors = ['#FFFFFF', '#F3F8FC', '#E6F0F9', '#F3F8FC', '#FFFFFF'];
const INSTAGRAM_PLATFORM_ID = 1;
const MemeCreatorInfoBottomSheet = ({
  bio,
  totalMemes,
  rightSwipes,
  linkedPlatformRedirectUrl,
  profilePhoto,
  handleName,
  linkedPlatformId,
}: Props) => {
  const title = 'Exclusively on Schmooze'; //Top #<n> creator on Schmooze ==> Change this copy and show number 1-3 based on leaderboard
  const isInstagramLinked = linkedPlatformId === INSTAGRAM_PLATFORM_ID;
  const onPressPageLink = async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.FeaturedCreatorBS,
      eventName: isInstagramLinked ? 'Clicked IG' : 'Twitter link',
      properties: { public_link: linkedPlatformRedirectUrl },
    });
    const canOpenLink = await Linking.canOpenURL(linkedPlatformRedirectUrl);
    if (canOpenLink) {
      Linking.openURL(linkedPlatformRedirectUrl);
    }
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.insideWrapper}>
        <LinearGradient
          colors={gradientColors}
          end={{ x: 1, y: 0 }}
          locations={[0, 0.12, 0.5, 0.88, 1]}
          start={{ x: 0, y: 0 }}
          style={styles.linearGradient}
        />
        <View style={styles.titleView}>
          <FastImage
            source={require('@images/UGCFlow/blue-leaf.webp')}
            style={[styles.leaves, { transform: [{ scaleX: -1 }] }]}
          />
          <StyledText style={styles.exclusiveTitle} variant="b2-m">
            {title}
          </StyledText>
          <FastImage
            source={require('@images/UGCFlow/blue-leaf.webp')}
            style={styles.leaves}
          />
        </View>
      </View>
      <View style={styles.bottomWrap}>
        <View style={styles.creatorInfoWrap}>
          <View style={styles.creatorInfo}>
            <Show
              when={profilePhoto.length > 0}
              fallback={
                <FastImage
                  resizeMode="contain"
                  source={require('@images/UGCFlow/featured-avtar.webp')}
                  style={styles.creatorImageFrame}
                />
              }
            >
              <View style={styles.creatorImageWrapper}>
                <FastImage
                  resizeMode="contain"
                  source={require('@images/UGCFlow/fc-frame.webp')}
                  style={styles.creatorImageFrame}
                />
                <FastImage
                  resizeMode="cover"
                  source={{ uri: profilePhoto ?? '' }}
                  style={styles.creatorPhoto}
                />
              </View>
            </Show>
            <View style={styles.creatorInfoInside}>
              <View style={styles.creatorHandleWrap}>
                <StyledText style={styles.info} variant="h4">
                  {handleName}
                </StyledText>
                <FastImage
                  resizeMode="contain"
                  source={require('@images/profile-verification-screen/blue-tick.webp')}
                  style={styles.handleVerifiedIcon}
                />
              </View>
              <View style={styles.metricCardView}>
                <View style={styles.metricCard}>
                  <StyledText style={styles.countInfo} variant="h3">
                    {totalMemes}
                  </StyledText>
                  <StyledText style={styles.countInfoText} variant="b2-m">
                    Total memes
                  </StyledText>
                </View>
                <View style={styles.sepratorView} />
                <View style={styles.metricCard}>
                  <StyledText style={styles.countInfo} variant="h3">
                    {rightSwipes}
                  </StyledText>
                  <StyledText style={styles.countInfoText} variant="b2-m">
                    Laughs earned
                  </StyledText>
                </View>
              </View>
            </View>
          </View>
          <Show when={bio.length > 0}>
            <StyledText style={styles.info} variant="b2-mi">
              {bio}
            </StyledText>
          </Show>
        </View>
        <Show when={linkedPlatformRedirectUrl.length > 0}>
          <Pressable
            style={[
              styles.socialMediaView,
              isInstagramLinked ? styles.instaView : styles.twitterView,
            ]}
            onPress={onPressPageLink}
          >
            <FastImage
              resizeMode="contain"
              style={styles.socialMediaIcon}
              source={
                isInstagramLinked
                  ? require('@assets/images/meme-swipe-screen/instagram.webp')
                  : require('@assets/images/meme-swipe-screen/twitter.webp')
              }
            />
            <StyledText style={styles.mediaInfo} variant="b2-m">
              For more memes from this creator, visit their{' '}
              <StyledText
                variant="b2-m"
                style={
                  isInstagramLinked ? styles.instaText : styles.twitterText
                }
              >
                {isInstagramLinked ? 'Instagram page' : 'Twitter page'}
              </StyledText>{' '}
              <StyledText>
                <LinkIcon
                  size={12}
                  strokeWidth={2}
                  color={
                    isInstagramLinked ? '#A74E7A' : colors.primary.yaleBlue
                  }
                />
              </StyledText>
            </StyledText>
          </Pressable>
        </Show>
      </View>
    </View>
  );
};

export default MemeCreatorInfoBottomSheet;
