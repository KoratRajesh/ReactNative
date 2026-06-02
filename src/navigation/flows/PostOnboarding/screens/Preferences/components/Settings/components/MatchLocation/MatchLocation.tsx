import { ArrowIcon, FlightIcon, StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { colors } from '@foundation';
import { useUserDetailsQuery } from '@hooks';
import { EventEnum } from '@managers/types';
import { useLogMatchLocationEvent } from '@utils/analytics/logMatchLocationEvent';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect } from 'react';
import { Pressable, StyleProp, View, ViewStyle } from 'react-native';
import styles from './styles';

const MatchLocationCard = ({
  onPress,
  isBorderVisible = false,
  style,
  isNudgeHidden = false,
}: {
  onPress: () => void;
  isBorderVisible?: boolean;
  style?: StyleProp<ViewStyle>;
  isNudgeHidden?: boolean;
}) => {
  const { data: userDetails } = useUserDetailsQuery();
  const logMatchLocationEvent = useLogMatchLocationEvent();

  useEffect(() => {
    logMatchLocationEvent(
      EventEnum.MatchPreferences,
      'Match Location Card Appeared'
    );
  }, [logMatchLocationEvent]);

  return (
    <Pressable
      style={[styles.wrapper, isBorderVisible && styles.border]}
      onPress={() => {
        onPress();
        logMatchLocationEvent(
          EventEnum.MatchPreferences,
          'Match Location Card Clicked'
        );
      }}
    >
      {!isNudgeHidden && (
        <View style={styles.nudgeWrapper}>
          <LinearGradient
            colors={['#093B5D', '#03253A']}
            style={styles.gradientBg}
          />
          <View style={styles.nudgeTextWrap}>
            <FlightIcon />
            <StyledText style={styles.nudgeText} variant="c1-m">
              USE TRAVEL PASS
            </StyledText>
            <ArrowIcon
              color={colors.background.tidalGreen}
              size={12}
              strokeWidth={2}
            />
          </View>
        </View>
      )}
      <View style={[styles.insideWrap, style || {}]}>
        <View style={styles.headerInfo}>
          <View style={styles.matchLocationHeader}>
            <FastImage
              source={require('@images/common/match-location.webp')}
              style={styles.locationIcon}
            />
            <StyledText variant="h4">Match location</StyledText>
          </View>
          <View style={styles.locationWrap}>
            <StyledText numberOfLines={1} style={styles.locationName}>
              {userDetails?.matchCity}
            </StyledText>
            <ArrowIcon color={colors.primary.yaleBlue} />
          </View>
        </View>
        <StyledText style={{ color: colors.typography.onyx }} variant="b2-m">
          {`Change your location to find matches from other places`}
        </StyledText>
      </View>
    </Pressable>
  );
};

export default MatchLocationCard;
