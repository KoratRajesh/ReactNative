import { LinearGradient } from 'expo-linear-gradient';
import { StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { View } from 'react-native';
import styles from './styles';
import { colors } from '@foundation';
import Svg, { Circle } from 'react-native-svg';

const size = 40;
const strokeWidth = 4;
const radius = (size - strokeWidth) / 2;
const circumference = 2 * Math.PI * radius;

const ReferEarnView = () => {
  const progress = 14;

  return (
    <View style={styles.wrapper}>
      <LinearGradient
        colors={['#F6FCE2', '#DDFBFF']}
        end={{ x: 0, y: 0 }}
        start={{ x: 1, y: 0 }}
        style={styles.gradientBg}
      />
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
          source={require('@images/ai-bot-screen/gift-icon.webp')}
          style={styles.giftIcon}
        />
      </View>
      <View style={styles.titleTextContainer}>
        <StyledText variant="h4">Refer & earn</StyledText>
        <StyledText style={styles.info} variant="b2-m">
          Invite 2 friend to claim
        </StyledText>
      </View>
      <FastImage
        resizeMode="contain"
        source={require('@images/user-profile/free-poke.webp')}
        style={styles.freePoke}
      />
    </View>
  );
};

export default ReferEarnView;
