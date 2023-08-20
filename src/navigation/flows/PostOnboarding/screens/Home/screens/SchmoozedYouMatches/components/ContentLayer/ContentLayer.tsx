import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { Image } from 'expo-image';
import CardStack from '../CardStack';
import { LoadingMatchCard } from '../../../../../../components';
import { BaseButton, Show, StyledText } from '@components';

import { useQueryClient } from '@providers';

import { QueryKeyGenerator } from '@utils';

import styles from './styles';
import type { Props } from './types';
import type { SchmoozedYouMatchesScreenNavigationProp } from '../../types';

const MATCH_REFETCH_COUNT = 1;

const ContentLayer = ({
  openUgcSheet,
  matchList,
  isFetching,
  onReportPress,
}: Props) => {
  const isLoadingMatches =
    isFetching && (matchList ? matchList.length === 0 : true);
  const hasMatches = !!matchList && matchList.length > 0;

  const queryClient = useQueryClient();
  const invalidateMatchQuery = () => {
    if ((matchList?.length ?? 0) <= MATCH_REFETCH_COUNT && !isFetching) {
      queryClient.invalidateQueries({
        exact: true,
        queryKey: QueryKeyGenerator.MatchUsers(),
      });
    }
  };

  return (
    <Show fallback={<LoadingMatchCard isPending />} when={!isLoadingMatches}>
      <Show fallback={<NoSchmoozedYouMatchesLayer />} when={hasMatches}>
        <View style={styles.wrapper}>
          <CardStack
            list={matchList ?? []}
            openUgcSheet={openUgcSheet}
            onReportPress={onReportPress}
            onSwipe={invalidateMatchQuery}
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
    if (isProfileUpdateTip) {
      navigation.navigate('UserProfile', { screen: 'UserProfileEdit' });
    } else {
      navigation.navigate('MemePreferences');
    }
  };

  const cardLabel = isProfileUpdateTip
    ? 'Schmoozers really hit it off talking about the shows & music they like. Add yours too!'
    : 'You can tune the memes based on your preference';
  const buttonLabel = isProfileUpdateTip
    ? 'Update profile'
    : 'Update meme preference';

  return (
    <View style={styles.noMatchesWrapper}>
      <View style={styles.topSection}>
        <Image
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
            <Image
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
                  <Image
                    source={require('@images/schmoozed-you-matches-screen/memesFrog.webp')}
                    style={styles.memesImage}
                  />
                }
              >
                <Image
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
