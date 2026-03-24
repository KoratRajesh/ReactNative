import {
  ArrowDivider,
  MatchMakerIcon,
  PrimaryButton,
  StyledGradientText,
  StyledText,
} from '@components';
import FastImage from '@d11/react-native-fast-image';
import { NavigationProp } from '../../types';
import { useNavigation } from '@react-navigation/native';
import { useFetchAvailableItems, useOracleCuratedForYouQuery } from '@hooks';
import CardFrame from '../CardFrame';
import { Profile } from '@api/v3/matches/types';
import { Animated, Dimensions, StyleSheet, View } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { AnalyticsManager, EventEnum } from '@managers';

const CuratedProfilesCard = ({ isFirstCard }: { isFirstCard: boolean }) => {
  const progressAnim = useRef(new Animated.Value(100)).current;
  const duration = 3000;

  const { data: curatedProfiles } = useOracleCuratedForYouQuery({});
  const { data: availableItems } = useFetchAvailableItems();
  const totalReveals = useMemo(() => {
    return availableItems?.itemsAvailable?.u1AiSearchReveal || 0;
  }, [availableItems]);

  const logEvent = useCallback(
    (eventName: string) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MemeCard,
        eventName,
        properties: {
          is_ai_search_bought: totalReveals > 0,
          ai_search_balance: totalReveals,
        },
      });
    },
    [totalReveals]
  );

  const profiles = useMemo(() => {
    const result: Profile[] = [];
    const categories = curatedProfiles?.categories || [];
    for (const category of categories) {
      for (const profile of category.profiles) {
        result.push(profile);
        if (result.length >= 3) return result;
      }
    }
    return result;
  }, [curatedProfiles]);

  useEffect(() => {
    if (isFirstCard) {
      logEvent('Match Maker Card Appeared');
      Animated.timing(progressAnim, {
        toValue: 0,
        duration: duration,
        useNativeDriver: false,
      }).start();
    }
    return () => progressAnim.stopAnimation();
  }, [isFirstCard, progressAnim, duration, logEvent]);

  const navigation = useNavigation<NavigationProp>();
  const onPressSeeAllProfiles = () => {
    logEvent('Match Maker Card Clicked');
    navigation.navigate('Meet', { source: 'meme_card' });
  };
  return (
    <CardFrame extraStyles={styles.cardFrame}>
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
        <StyledText style={styles.title} variant="b-ultra">
          Riya curated profiles from previous conversation
        </StyledText>
        <View style={styles.curatedTitleWrapper}>
          <View style={{ opacity: 0.5 }}>
            <ArrowDivider width={60} />
          </View>
          <FastImage
            resizeMode="contain"
            source={require('@images/common/green-leaf.webp')}
            style={styles.leftLeaf}
          />
          <StyledGradientText
            colors={['#E1F5A2', '#8DCFA3']}
            style={styles.curatedTitleText}
            variant="h3"
          >
            Curated profiles
          </StyledGradientText>
          <FastImage
            resizeMode="contain"
            source={require('@images/common/green-leaf.webp')}
            style={styles.rightLeaf}
          />
          <View style={{ opacity: 0.5 }}>
            <ArrowDivider width={60} />
          </View>
        </View>
        <View style={styles.profileImagesWrapper}>
          {profiles?.map((profile) => (
            <FastImage
              key={profile.userId}
              resizeMode="cover"
              source={{ uri: profile.profilePhotoUrl }}
              style={styles.profileImage}
            />
          ))}
        </View>
        <PrimaryButton
          icon={<MatchMakerIcon />}
          label="See all profiles"
          size="lg"
          textColor={colors.primary.yaleBlue}
          variant="white"
          onPress={onPressSeeAllProfiles}
        />
      </View>
    </CardFrame>
  );
};

const styles = StyleSheet.create({
  bgImage: StyleSheet.absoluteFillObject,
  cardFrame: { borderWidth: 0 },
  curatedTitleText: {
    textAlign: 'center',
  },
  curatedTitleWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  leftLeaf: {
    height: 20,
    width: 8,
  },
  profileImage: {
    aspectRatio: 96 / 120,
    borderRadius: borderRadii.lg,
    width: (Dimensions.get('window').width - 88) / 3,
  },
  profileImagesWrapper: {
    flexDirection: 'row',
    gap: dimensions[4],
    justifyContent: 'center',
  },
  progressBar: {
    backgroundColor: colors.background.tidalGreen,
    height: '100%',
  },
  progressContainer: {
    backgroundColor: colors.common.transparent,
    bottom: 0,
    height: dimensions[1.5],
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  rightLeaf: {
    height: 20,
    transform: [{ scaleX: -1 }],
    width: 8,
  },
  title: { color: colors.background.arcticBlue, textAlign: 'center' },
  wrapper: {
    alignItems: 'center',
    flex: 1,
    gap: dimensions[10],
    justifyContent: 'center',
    paddingHorizontal: dimensions[5],
  },
});

export default CuratedProfilesCard;
