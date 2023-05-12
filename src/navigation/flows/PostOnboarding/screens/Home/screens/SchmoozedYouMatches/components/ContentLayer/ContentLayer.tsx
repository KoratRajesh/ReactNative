import { useCallback, useState } from 'react';
import { Image, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';

import CardStack from '../CardStack';
import CountBadge from '../CountBadge';
import { LoadingMatchCard } from '../../../../../../components';
import { Button, IdeaIcon, Show, StyledText } from '@components';

import { useMatchSuggestionsQuery } from '@hooks';
import { useQueryClient } from '@providers';
import { useMemeVibeSheetRef } from '../../../../providers';

import { QueryKeyGenerator } from '@utils';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { SchmoozedYouMatchesScreenNavigationProp } from '../../types';

const MATCH_REFETCH_COUNT = 3;

const ContentLayer = () => {
  const { data: matchMap, isFetching } = useMatchSuggestionsQuery({
    select: (data) => data.schmoozedYouMatchMap,
  });

  const isLoadingMatches =
    isFetching && (matchMap ? matchMap.size === 0 : true);
  const hasMatches = !!matchMap && matchMap.size > 0;

  const queryClient = useQueryClient();
  const invalidateMatchQuery = () => {
    if ((matchMap?.size ?? 0) <= MATCH_REFETCH_COUNT && !isFetching) {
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
          <CountBadge count={matchMap?.size ?? 0} />
          <CardStack
            map={matchMap ?? new Map()}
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
  const memeVibeSheetRef = useMemeVibeSheetRef();
  const openProfileEditOrMemeVibe = () => {
    if (isProfileUpdateTip) {
      navigation.navigate('UserProfile', { screen: 'UserProfileEdit' });
    } else {
      memeVibeSheetRef?.current?.present();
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
          source={require('@images/schmoozed-you-matches-screen/match-icon.webp')}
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
            <IdeaIcon color={colors.trexPurple} size={dimensions[5]} />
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
                    source={require('@images/common/memes.webp')}
                    style={styles.memesImage}
                  />
                }
              >
                <Image
                  source={require('@images/schmoozed-you-matches-screen/edit-profile.webp')}
                  style={styles.editProfileImage}
                />
              </Show>
              <StyledText style={styles.cardDescription} variant="b2-m">
                {cardLabel}
              </StyledText>
            </View>

            <View>
              <Button
                colorScheme="white"
                label={buttonLabel}
                size="sm"
                variant="secondary"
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
