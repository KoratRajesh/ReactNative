import * as Haptics from 'expo-haptics';
import { Animated, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { PreferenceIcon, PrimaryButton, StyledText } from '@components';
import styles from './styles';
import { useEffect, useRef } from 'react';
import { Props } from './types';
import { useNavigation } from '@react-navigation/native';
import { NavigationProp } from '../../../MemeSwipe/types';
import { colors } from '@foundation';
import { PreferenceTypes } from '@navigation/flows/PostOnboarding/screens/Preferences/types';
import { AnalyticsManager, EventEnum } from '@managers';

const duration = 3000;
const ExpandMatchFilterCard = ({ isFirstCard }: Props) => {
  const progressAnim = useRef(new Animated.Value(100)).current;
  const navigation = useNavigation<NavigationProp>();

  useEffect(() => {
    if (isFirstCard) {
      Animated.timing(progressAnim, {
        toValue: 0,
        duration: duration,
        useNativeDriver: false,
      }).start();
    }
    return () => progressAnim.stopAnimation();
  }, [isFirstCard, progressAnim]);

  useEffect(() => {
    if (isFirstCard) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MatchExhaustionCard,
        eventName: 'Appeared',
      });
    }
  }, [isFirstCard]);

  const onPressChangePreference = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MatchExhaustionCard,
      eventName: 'Change my preferences',
    });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    navigation.navigate('Preferences', {
      preference: PreferenceTypes.MATCH_PREFERENCE,
    });
  };

  return (
    <View style={styles.mainWrapper}>
      <View style={styles.wrapper}>
        <FastImage
          source={require('@images/behaviour-score/rating-intro-card-bg.webp')}
          style={styles.bgImage}
        />
        <View style={styles.progressContainer}>
          <Animated.View
            style={[
              styles.progressBar,
              {
                width: progressAnim.interpolate({
                  inputRange: [0, 100],
                  outputRange: ['0%', '100%'],
                }),
              },
            ]}
          />
        </View>
        <View style={styles.contentWrapper}>
          <FastImage
            resizeMode="contain"
            source={require('@images/meme-swipe-screen/no-people-found.webp')}
            style={styles.noPeopleIcon}
          />
          <View style={styles.infoWrap}>
            <StyledText style={styles.title} variant={'h2'}>
              {`That's everyone!`}
            </StyledText>
            <StyledText style={styles.infoText}>
              {`You've seen all the people nearby. Adjust the age filters or check later.`}
            </StyledText>
          </View>
          <PrimaryButton
            icon={<PreferenceIcon color={colors.common.white} />}
            label="Change my preference"
            size="lg"
            onPress={onPressChangePreference}
          />
        </View>
      </View>
    </View>
  );
};

export default ExpandMatchFilterCard;
