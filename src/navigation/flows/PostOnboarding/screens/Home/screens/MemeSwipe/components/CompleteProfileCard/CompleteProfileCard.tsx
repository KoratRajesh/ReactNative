import { BaseButton, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { useUserDetailsQuery } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { ProfileProgressRing } from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileOverview/components/Avatar';
import { useNavigation } from '@react-navigation/native';
import { getAge } from '@utils';
import { LinearGradient } from 'expo-linear-gradient';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';

import CardFrame from '../CardFrame';
import styles from './styles';
import { NavigationProp } from './types';

const CompleteProfileCard = () => {
  const { data } = useUserDetailsQuery();
  const gradientColors = [
    '#CEE9E6',
    '#D6EDEA',
    '#F8FCFB',
    colors._newColors.common.white,
  ].reverse();

  const navigation = useNavigation<NavigationProp>();

  const onPressButton = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.FeedScreen,
      eventName: 'Update Profile CTA',
    });
    navigation.navigate('UserProfile', {
      screen: 'UserProfileEdit',
      params: {
        openCompletetionModal: true,
      },
    });
  };
  return (
    <CardFrame extraStyles={{ borderWidth: 0 }}>
      <LinearGradient
        colors={gradientColors}
        locations={[0.25, 0.4, 0.8, 1]}
        style={{
          flex: 1,
          gap: dimensions[4],
          paddingHorizontal: dimensions[5],
          paddingVertical: dimensions[4],
          alignContent: 'center',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <StyledText
          variant="h2"
          style={{
            textAlign: 'center',
          }}
        >
          100% completed profiles get 2x more likes
        </StyledText>
        <View
          style={styles.imageTile}
          // onPress={onPress}
        >
          <View style={styles.circleWrapper}>
            <View style={styles.imageWrapper}>
              <ProfileProgressRing />
              <FastImage
                style={styles.image}
                source={{
                  uri:
                    (data && data.userMedia.length > 0
                      ? data.userMedia[0].photoUrl
                      : '') ?? '',
                }}
              />
            </View>
            <View style={styles.tagWrapper}>
              <StyledText variant="b2-m">
                {data?.profileCompletionPercentage}% completed
              </StyledText>
            </View>
          </View>
        </View>
        <StyledText variant="h3">
          {data?.firstName}, {getAge(data!.dob)}
        </StyledText>
        <StyledText
          style={{
            textAlign: 'center',
            color: colors._newColors.typography.onyx,
          }}
        >
          Get 2 FREE compliments from Schmooze on 100% completion, and
          compliment the ones you really like
        </StyledText>

        <BaseButton label="Update profile" size="sm" onPress={onPressButton} />
      </LinearGradient>
      <FastImage
        resizeMode="cover"
        source={require('@images/meme-swipe-screen/compliment-pattern.webp')}
        style={{
          // backgroundColor: colors.red,
          width: '100%',
          position: 'absolute',
          top: 0,

          aspectRatio: 342 / 149,
        }}
      />
    </CardFrame>
  );
};

export default CompleteProfileCard;
