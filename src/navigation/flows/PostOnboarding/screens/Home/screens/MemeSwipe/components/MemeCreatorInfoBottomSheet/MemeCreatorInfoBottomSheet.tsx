import { LinkIcon, StyledText } from '@components';
import { Linking, Pressable, View } from 'react-native';
import { styles } from './styles';
import { LinearGradient } from 'expo-linear-gradient';
import FastImage from 'react-native-fast-image';
import { colors } from '@foundation';

const gradientColors = ['#FFFFFF', '#F3F8FC', '#E6F0F9', '#F3F8FC', '#FFFFFF'];
const MemeCreatorInfoBottomSheet = () => {
  const title = 'Exclusively on Schmooze'; //Top #<n> creator on Schmooze ==> Change this copy and show number 1-3 based on leaderboard
  const isInsta = true;
  const totalMemes = 69;
  const usersLoved = '1.82K';
  const onPressPost = (igLink: string) => {
    console.log(igLink);
    Linking.openURL('https://www.youtube.com/');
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
            <View style={styles.creatorImageWrapper}>
              <FastImage
                resizeMode="contain"
                source={require('@images/UGCFlow/fc-frame.webp')}
                style={styles.creatorImageFrame}
              />
              <FastImage
                resizeMode="cover"
                source={require('@images/ai-bot-screen/roast-image.webp')}
                style={styles.creatorPhoto}
              />
            </View>
            <View style={styles.creatorInfoInside}>
              <View style={styles.creatorHandleWrap}>
                <StyledText style={styles.info} variant="h4">
                  dankkinda_memes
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
                    {usersLoved}
                  </StyledText>
                  <StyledText style={styles.countInfoText} variant="b2-m">
                    Users loved
                  </StyledText>
                </View>
              </View>
            </View>
          </View>
          <StyledText style={styles.info} variant="b2-mi">
            India’s favourite stop for dank memes & controversial memes
          </StyledText>
        </View>
        <Pressable
          style={[
            styles.socialMediaView,
            isInsta ? styles.instaView : styles.twitterView,
          ]}
          onPress={() => onPressPost('')}
        >
          <FastImage
            resizeMode="contain"
            style={styles.socialMediaIcon}
            source={require(isInsta
              ? '@images/meme-swipe-screen/instagram.webp'
              : '@assets/images/meme-swipe-screen/twitter.webp')}
          />
          <StyledText style={styles.mediaInfo} variant="b2-m">
            YouFor more memes from this creator, visit their{' '}
            <StyledText
              style={isInsta ? styles.instaText : styles.twitterText}
              variant="b2-m"
            >
              {isInsta ? 'Instagram page' : 'Twitter page'}
            </StyledText>{' '}
            <StyledText>
              <LinkIcon
                color={isInsta ? '#A74E7A' : colors.primary.yaleBlue}
                size={12}
                strokeWidth={2}
              />
            </StyledText>
          </StyledText>
        </Pressable>
      </View>
    </View>
  );
};

export default MemeCreatorInfoBottomSheet;
