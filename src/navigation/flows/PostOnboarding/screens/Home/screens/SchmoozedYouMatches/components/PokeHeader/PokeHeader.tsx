import {
  useFetchInitData,
  useSchmoozedYouMatchesV2,
  useToPokeProfiles,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import React, { useCallback, useEffect, useMemo } from 'react';
import { TouchableOpacity, View } from 'react-native';
// import { useCalculateSyGrid } from '../../hooks';
import { borderRadii, colors, dimensions } from '@foundation';
import { StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';

const PokeHeader = React.memo(
  ({
    onPress,
    source,
    u2_pokes_count,
  }: // is_ai_match_search_eligible,
  {
    onPress: () => void;
    source?: 'meme-swipe' | 'schmoozed-you';
    u2_pokes_count: number;
    // is_ai_match_search_eligible: boolean;
  }) => {
    const { data: pokeProfilesData } = useToPokeProfiles();
    // const { sections: syGrid } = useCalculateSyGrid();
    const pokeProfiles = useMemo(
      () => pokeProfilesData?.suggestions,
      [pokeProfilesData]
    );
    const { data: matches } = useSchmoozedYouMatchesV2();
    const { data: configData } = useFetchInitData();
    const pokedProfiles = useMemo(
      () =>
        matches?.bucketedSyMatches.flatMap((bucket) =>
          bucket.matches.filter((match) => match.matchUserActions?.pokeNote)
        ),
      [matches]
    );
    const profiles = useMemo(() => {
      if (source === 'schmoozed-you') {
        return pokeProfiles;
      } else if (pokedProfiles?.length) {
        return pokedProfiles;
      }
      return pokeProfiles;
    }, [pokedProfiles, source, pokeProfiles]);
    const profileCount = useMemo(() => {
      if (source === 'schmoozed-you') {
        return pokeProfilesData?.totalPokeSuggestionCount;
      } else if (pokedProfiles?.length) {
        return pokedProfiles.length;
      }
      return pokeProfilesData?.totalPokeSuggestionCount;
    }, [
      pokeProfilesData?.totalPokeSuggestionCount,
      pokedProfiles?.length,
      source,
    ]);
    const pronoun = useMemo(() => {
      if (!profiles?.length) return '';
      if (profiles.length > 1) {
        return 'them';
      }
      const gender = profiles[0].otherUserProfile.gender;
      if (gender === 'Female') {
        return 'her';
      } else if (gender === 'Male') {
        return 'him';
      } else {
        return 'them';
      }
    }, [profiles]);
    useEffect(() => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.PokeNudge,
        eventName: 'Appeared',
        properties: {
          screen: source,
          type: u2_pokes_count > 0 ? 'u2_poke' : 'poke',
          u2_pokes: u2_pokes_count,
          pokeProfiles: pokeProfiles?.length,
        },
      });
    }, [source, pokeProfiles?.length, u2_pokes_count]);

    // useEffect(() => {
    //   AnalyticsManager.logEvent({
    //     eventType: EventEnum.SchmoozedYouScreen,
    //     eventName: 'Opened',
    //     properties: {
    //       u2_pokes: u2_pokes_count,
    //       pokeProfiles: pokeProfiles?.length,
    //       is_ai_match_search_eligible: is_ai_match_search_eligible,
    //       syProfiles: syGrid.reduce(
    //         (acc, curr) => acc + (curr?.data?.length || 0),
    //         0
    //       ),
    //     },
    //   });
    // }, [
    //   is_ai_match_search_eligible,
    //   pokeProfiles?.length,
    //   syGrid,
    //   u2_pokes_count,
    // ]);
    const firstUserName = useMemo(() => {
      if (!profiles?.length) return '';
      return profiles[0].otherUserProfile?.firstName ?? '';
    }, [profiles]);

    const sendEventAndOnPress = useCallback(() => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.PokeNudge,
        eventName: 'Clicked',
        properties: {
          screen: source,
          type: u2_pokes_count > 0 ? 'u2_poke' : 'poke',
          total_u2_profiles: u2_pokes_count,
          pokeProfiles: pokeProfiles?.length,
        },
      });
      onPress();
    }, [source, u2_pokes_count, pokeProfiles?.length, onPress]);

    if (!profiles?.length) return null;
    return (
      <TouchableOpacity
        style={{
          // width: '100%',
          backgroundColor: colors.primary.blueShadesBlue_11,
          padding: dimensions[2],
          borderRadius: source == 'meme-swipe' ? borderRadii.sm : undefined,
          flexDirection: 'row',
          alignItems: 'center',
          // borderWidth: source == 'meme-swipe' ? 1 : 0,
          // borderColor: colors.divider.dividerBlueDiv,
        }}
        onPress={sendEventAndOnPress}
      >
        <View style={{ flex: 1, flexShrink: 1 }}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              marginBottom: dimensions[1],
            }}
          >
            <StyledText
              style={{ letterSpacing: 1, color: colors.typography.blueDivText }}
              variant="c1-m"
            >
              {source == 'schmoozed-you'
                ? '👉 POKE ' + pronoun.toUpperCase()
                : pokedProfiles?.length
                ? '😋 HI, MISS POPULAR'
                : '👉 POKE ' + pronoun.toUpperCase()}
            </StyledText>
            {source === 'meme-swipe' &&
              !configData?.userAppConfig?.poke?.previousPokeDate && (
                <View
                  style={{
                    paddingHorizontal: dimensions[1],
                    backgroundColor: colors.semantics.cinnamonRed,
                    borderRadius: borderRadii.sm,
                    marginLeft: dimensions[2],
                  }}
                >
                  <StyledText
                    style={{ color: colors.typography.typoWhite }}
                    variant="c1-m"
                  >
                    NEW
                  </StyledText>
                </View>
              )}
          </View>
          {profiles?.length === 1 ? (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <StyledText
                variant="b2-m"
                style={{
                  color: colors.primary.blueShadesBlue_1,
                  flexShrink: 1,
                }}
              >
                {source == 'schmoozed-you'
                  ? `${firstUserName} saw your profile but didn’t react.`
                  : pokedProfiles?.length
                  ? `${firstUserName} just poked you! See what ${
                      profiles?.[0]?.otherUserProfile?.gender === 'Female'
                        ? 'she'
                        : 'he'
                    } said?`
                  : `${firstUserName} saw your profile but didn’t react.`}
              </StyledText>
            </View>
          ) : (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <StyledText
                variant="b2-m"
                style={{
                  color: colors.primary.blueShadesBlue_1,
                  flexShrink: 1,
                  borderWidth: 1,
                  borderColor: colors.common.transparent,
                }}
              >
                {source == 'schmoozed-you'
                  ? `${firstUserName} & ${
                      profileCount ? profileCount - 1 : profiles.length - 1
                    } ${
                      (profileCount || 0) - 1 > 1 ? 'others' : 'other'
                    } saw your profile but didn’t react.`
                  : pokedProfiles?.length
                  ? `${firstUserName} & ${
                      profileCount ? profileCount - 1 : profiles.length - 1
                    } ${
                      (profileCount || 0) - 1 > 1 ? 'others' : 'other'
                    } just poked you! See what they said?`
                  : `${firstUserName} & ${
                      profileCount ? profileCount - 1 : profiles.length - 1
                    } ${
                      (profileCount || 0) - 1 > 1 ? 'others' : 'other'
                    } saw your profile but didn’t react.`}
              </StyledText>
            </View>
          )}
        </View>
        <View
          style={{
            alignItems: 'center',
            justifyContent: 'center',
            marginLeft: dimensions[2],
          }}
        >
          <View style={{ flexDirection: 'row' }}>
            {profiles.slice(0, 1).map((item, index) => {
              return (
                <FastImage
                  key={item.otherUserProfile.userId}
                  source={{
                    uri: item.otherUserProfile.userMedia?.[0]?.photoUrl,
                  }}
                  style={{
                    width: dimensions[10],
                    aspectRatio: 1,
                    borderRadius: dimensions[5],
                    marginLeft: index ? dimensions[6] * -1 : 0,
                    zIndex: profiles.length - index,
                    borderWidth: 1.5,
                    borderColor: colors.primary.blueShadesBlue_11,
                  }}
                />
              );
            })}
          </View>
          <FastImage
            resizeMode="contain"
            source={require('@images/poke/circularPoke.webp')}
            style={{
              width: dimensions[5],
              aspectRatio: 1,
              borderRadius: borderRadii.full,
              position: 'absolute',
              bottom: dimensions[1] * -1,
              zIndex: profiles.length,
              borderColor: colors.primary.blueShadesBlue_11,
            }}
          />
        </View>
      </TouchableOpacity>
    );
  }
);

export default PokeHeader;
