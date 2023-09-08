import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import FastImage from 'react-native-fast-image';
import CardStack from '../CardStack';
import { LoadingMatchCard } from '../../../../../../components';
import { BaseButton, Show, StyledText } from '@components';
import styles from './styles';
import type { Props } from './types';
import type { SchmoozedYouMatchesScreenNavigationProp } from '../../types';
import { AnalyticsManager, EventEnum } from '@managers';
import { useUnfilledSections } from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileEdit/hooks';

const texts = {
  PROMPT: `Write a bit about yourself. A catchy prompt can spark great conversations!`,
  SHOWS:
    'Schmoozers really hit it off talking about the shows they like. Add yours too!',
  MUSIC:
    'Schmoozers really hit it off talking about the music they like. Add yours too!',
};

const ContentLayer = ({
  openUgcSheet,
  matchList,
  isFetching,
  onReportPress,
}: Props) => {
  const isLoadingMatches =
    isFetching && (matchList ? matchList.length === 0 : true);
  const hasMatches = !!matchList && matchList.length > 0;

  return (
    <Show fallback={<LoadingMatchCard isPending />} when={!isLoadingMatches}>
      <Show fallback={<NoSchmoozedYouMatchesLayer />} when={hasMatches}>
        <View style={styles.wrapper}>
          <CardStack
            list={matchList ?? []}
            openUgcSheet={openUgcSheet}
            onReportPress={onReportPress}
          />
        </View>
      </Show>
    </Show>
  );
};

const NoSchmoozedYouMatchesLayer = () => {
  const [isProfileUpdateTip, setIsProfileUpdateTip] = useState(
    Math.random() > 0.5
  );
  useFocusEffect(
    useCallback(() => {
      setIsProfileUpdateTip(Math.random() > 0.5);
    }, [])
  );

  const navigation = useNavigation<SchmoozedYouMatchesScreenNavigationProp>();
  const openProfileEditOrMemeVibe = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.SchmoozedYouScreen,
      eventName: isProfileUpdateTip
        ? 'Update profile'
        : 'Update meme preference',
    });
    if (isProfileUpdateTip) {
      navigation.navigate('UserProfile', { screen: 'UserProfileEdit' });
    } else {
      navigation.navigate('MemePreferences');
    }
  };
  const getRandomText = (options) => {
    // Shuffle the array to make the selection random
    const shuffledOptions = options.sort(() => Math.random() - 0.5);

    // Pick the first item from the shuffled array
    const selectedOption = shuffledOptions[0];

    // Return the corresponding text
    return texts[selectedOption];
  };
  const { list } = useUnfilledSections();

  const randomText = getRandomText(list);
  const cardLabel = isProfileUpdateTip
    ? randomText
    : 'You can tune the memes based on your preference';
  const buttonLabel = isProfileUpdateTip
    ? 'Update profile'
    : 'Update meme preference';

  return (
    <View style={styles.noMatchesWrapper}>
      <View style={styles.topSection}>
        <FastImage
          source={require('@images/schmoozed-you-matches-screen/likes-you.webp')}
          style={styles.likesYouImage}
        />
        <View style={styles.topSectionContent}>
          <StyledText variant="h3">Likes you</StyledText>
          <StyledText style={styles.topSectionDescription} variant="b2-m">
            When someone Schmooze-es your profile, you’ll find them here
          </StyledText>
        </View>
      </View>

      <View style={styles.cardWrapper}>
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <FastImage
              source={require('@images/schmoozed-you-matches-screen/Tips.webp')}
              style={{ height: 20, aspectRatio: 1 }}
            />
            <StyledText style={styles.cardHeaderText} variant="b2-m">
              Tips & tricks
            </StyledText>
          </View>
          <View style={styles.cardContentWrapper}>
            <View style={styles.cardContent}>
              <Show
                when={isProfileUpdateTip}
                fallback={
                  <FastImage
                    source={require('@images/schmoozed-you-matches-screen/memesFrog.webp')}
                    style={styles.memesImage}
                  />
                }
              >
                <FastImage
                  source={require('@images/schmoozed-you-matches-screen/profile-edit.webp')}
                  style={styles.editProfileImage}
                />
              </Show>
              <StyledText style={styles.cardDescription} variant="b2-m">
                {cardLabel}
              </StyledText>
            </View>

            <View>
              <BaseButton
                label={buttonLabel}
                size="sm"
                onPress={openProfileEditOrMemeVibe}
              />
            </View>
          </View>
        </View>
      </View>
    </View>
  );
};

export default ContentLayer;
