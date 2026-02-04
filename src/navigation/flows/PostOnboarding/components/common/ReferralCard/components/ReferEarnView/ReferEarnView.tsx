import { LinearGradient } from 'expo-linear-gradient';
import { StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { View } from 'react-native';
import styles from './styles';
import { colors } from '@foundation';
import Svg, { Circle } from 'react-native-svg';
import { useFetchReferralCard } from '@hooks';

const size = 40;
const strokeWidth = 4;
const radius = (size - strokeWidth) / 2;
const circumference = 2 * Math.PI * radius;

const ReferEarnView = () => {
  const { data } = useFetchReferralCard();
  const maxCount = data?.progressBarDetails?.maxCount ?? 0;
  const invitedCount = data?.progressBarDetails?.invitedCount ?? 0;
  const progress =
    invitedCount == 0 ? 10 : Math.min((invitedCount / maxCount) * 100, 100);
  const title = data?.title ?? '';
  const subtitle = data?.subtitle ?? '';
  const isEligible = invitedCount > 0; //data?.isEligible ?? false;
  const giftUrl = data?.giftImageUrl ?? '';
  const friendsList = [
    'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/referral/normalinvite.webp',
    'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/referral/normalinvite.webp',
    'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/referral/normalinvite.webp',
  ];

  const friendsListIcon = friendsList.slice(0, 3).map((item, index) => (
    <FastImage
      key={item}
      resizeMode="cover"
      style={[styles.friendsListIcon, { marginLeft: index > 0 ? -12 : 0 }]}
      source={{
        uri: item,
      }}
    />
  ));

  return (
    <View style={styles.wrapper}>
      <LinearGradient
        colors={['#F6FCE2', '#DDFBFF']}
        end={{ x: 0, y: 0 }}
        start={{ x: 1, y: 0 }}
        style={styles.gradientBg}
      />
      <View style={styles.insideWrap}>
        <View style={styles.infoWrap}>
          {isEligible ? (
            <View style={styles.giftIconWrap}>
              <View style={styles.progressWrapper}>
                <Svg height={size} width={size}>
                  <Circle
                    cx={size / 2}
                    cy={size / 2}
                    fill="none"
                    r={radius}
                    stroke={colors.divider.dividerWhiteDiv}
                    strokeWidth={strokeWidth}
                  />
                  <Circle
                    cx={size / 2}
                    cy={size / 2}
                    fill="none"
                    origin={`${size / 2}, ${size / 2}`}
                    r={radius}
                    rotation="-90"
                    stroke={colors.primary.yaleBlue}
                    strokeDasharray={circumference}
                    strokeDashoffset={circumference * (1 - progress / 100)}
                    strokeLinecap="round"
                    strokeWidth={strokeWidth}
                  />
                </Svg>
              </View>
              <FastImage
                resizeMode="contain"
                source={require('@images/user-profile/reward.webp')}
                style={styles.giftIcon}
              />
            </View>
          ) : (
            <View style={styles.friendsList}>{friendsListIcon}</View>
          )}
          <View style={styles.titleTextContainer}>
            {title.length > 0 ? (
              <StyledText variant="h4">{title}</StyledText>
            ) : null}
            {subtitle.length > 0 ? (
              <StyledText style={styles.info} variant="b2-m">
                {subtitle}
              </StyledText>
            ) : null}
          </View>
        </View>
        {isEligible ? (
          giftUrl ? (
            <View style={styles.freeGiftWrap}>
              <FastImage
                key={giftUrl}
                resizeMode="contain"
                style={styles.freePoke}
                source={{
                  priority: FastImage.priority.high,
                  uri: giftUrl,
                }}
              />
            </View>
          ) : null
        ) : (
          <FastImage
            key={giftUrl}
            resizeMode="contain"
            style={styles.inviteFriend}
            source={{
              priority: FastImage.priority.high,
              uri: giftUrl,
            }}
          />
        )}
      </View>
    </View>
  );
};

export default ReferEarnView;
