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
  const progress = maxCount > 1 && invitedCount > 0 ? 50 : 10;
  const title = data?.title ?? '';
  const subtitle = data?.subtitle ?? '';
  const isEligible = data?.isEligible ?? false;

  return (
    <View style={styles.wrapper}>
      <LinearGradient
        colors={['#F6FCE2', '#DDFBFF']}
        end={{ x: 0, y: 0 }}
        start={{ x: 1, y: 0 }}
        style={styles.gradientBg}
      />
      <View style={styles.insideWrap}>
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
        ) : null}
        <View style={styles.titleTextContainer}>
          {title.length > 0 ? (
            <StyledText variant="h4">{title}</StyledText>
          ) : null}
          {subtitle.length > 0 ? (
            <StyledText
              style={isEligible ? styles.info : styles.info1}
              variant="b2-m"
            >
              {subtitle}
            </StyledText>
          ) : null}
        </View>
      </View>
      {data?.giftImageUrl ? (
        <FastImage
          key={data.giftImageUrl}
          resizeMode="cover"
          style={styles.freePoke}
          source={{
            priority: FastImage.priority.high,
            uri: data.giftImageUrl,
          }}
        />
      ) : null}
    </View>
  );
};

export default ReferEarnView;
