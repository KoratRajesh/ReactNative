import * as Haptics from 'expo-haptics';

import {
  ArrowIcon,
  CenterModal,
  CenterModalRef,
  CrossIcon,
  EyeIcon,
  PrimaryButton,
  StyledText,
} from '@components';
import { CompositeScreenProps, useNavigation } from '@react-navigation/native';
import {
  ImageBackground,
  Pressable,
  ScrollView,
  TouchableOpacity,
  View,
} from 'react-native';
import { Path, Svg } from 'react-native-svg';
import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { borderRadii, colors, dimensions } from '@foundation';
import { gradientColors, gradientProps, styles } from './styles';
import { useSendPoke, useToPokeProfiles } from '@hooks/poke';

import AboutPoke from './AboutPoke';
import { AnalyticsManager } from '@managers';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { EventEnum } from '@managers';
import FastImage from '@d11/react-native-fast-image';
import { Gender } from '@types';
import { HomeScreenTabParamList } from '@navigation/flows/PostOnboarding/screens';
import { LinearGradient } from 'expo-linear-gradient';
import { MatchProfile } from '@api/v3/matches/types';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';
import { getAge } from '@utils';
import { useSchmoozedYouMatchesV2 } from '@hooks/matchData';
import { useViewProfileMutation } from '@hooks/userDetails';

type Props = CompositeScreenProps<
  BottomTabScreenProps<HomeScreenTabParamList, 'MemeSwipe'>,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;
type NavigationProp = Props['navigation'];
const ToPoke = React.memo(({ heading }: { heading?: string }) => {
  const centerModalref = useRef<CenterModalRef>(null);
  const { data: matches } = useSchmoozedYouMatchesV2();
  const { calculateActualNewIds, mutate: viewProfileMutate } =
    useViewProfileMutation({});
  const navigation = useNavigation<NavigationProp>();
  const { data: pokeProfilesData, isLoading } = useToPokeProfiles();
  const { mutate: sendPokeMutate } = useSendPoke();
  const pokeProfiles = useMemo(
    () => pokeProfilesData?.suggestions,
    [pokeProfilesData]
  );
  const onPressButton = useCallback(
    (item: MatchProfile) => {
      if (!item) {
        return;
      }
      const isSchmooze = item?.matchDetails?.otherUserStatus ?? false;
      if (isSchmooze) return;
      AnalyticsManager.logEvent({
        eventType: EventEnum.SchmoozedYouScreen,
        eventName: 'Poke CTA',
        properties: {
          total_poke_profiles: pokeProfiles?.length,
          total_matches: matches?.totalSyMatchesCount,
        },
      });
      navigation.navigate('PokeProfile', {
        type: 'pending',
        parent: 'meme-swipe',
        pokeProfile: item,
      });
    },
    [matches?.totalSyMatchesCount, navigation, pokeProfiles?.length]
  );

  const onKnowMorePress = useCallback(() => {
    centerModalref.current?.present();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    AnalyticsManager.logEvent({
      eventType: EventEnum.SchmoozedYouScreen,
      eventName: 'Know more',
    });
  }, []);
  useEffect(() => {
    if (!isLoading && pokeProfiles?.length) {
      const actualNewIds = calculateActualNewIds(
        pokeProfiles.map((item: MatchProfile) => item.otherUserProfile.userId)
      );
      viewProfileMutate({
        payload: {
          other_user_ids: actualNewIds,
          flow_name: 'POKE_MINI_VIEW',
        },
      });
    }
  }, [calculateActualNewIds, isLoading, pokeProfiles, viewProfileMutate]);
  const getPronoun = useCallback((gender?: Gender) => {
    if (!gender) {
      return '';
    }
    return gender?.toLowerCase() == 'female'
      ? 'her'
      : gender?.toLowerCase() == 'male'
      ? 'him'
      : 'them';
  }, []);

  const onPressDismiss = useCallback(
    (item: MatchProfile) => {
      sendPokeMutate({
        otherUserId: item.otherUserProfile.userId,
        isHidden: true,
      });
    },
    [sendPokeMutate]
  );

  if (isLoading || !pokeProfiles?.length) {
    return null;
  }

  return (
    <View>
      <HeaderBackgroundSvg />

      <LinearGradient
        colors={gradientColors.main}
        {...gradientProps.main}
        style={styles.gradientContainer}
      >
        <StyledText style={styles.titleText} variant="h4-i">
          {heading || 'Saw you but didn’t react 🤔'}
        </StyledText>
        <View style={styles.spacer} />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={[
            styles.horizontalScrollContent,
            pokeProfiles.length === 1 && styles.centerSingleItem,
          ]}
        >
          {pokeProfiles.map((item: MatchProfile, index: number) => {
            if (!item) {
              return null;
            }
            return (
              <Pressable
                key={
                  item?.otherUserProfile?.bio +
                  item?.otherUserProfile?.userId +
                  index.toString()
                }
                style={[
                  styles.cardContainer,
                  pokeProfiles.length === 1 && { marginRight: 0 },
                  { alignItems: 'center' },
                ]}
                onPress={() => {
                  onPressButton(item);
                }}
              >
                <View>
                  {!!item.pokeSuggestionMeta?.lastViewedStr && (
                    <View style={styles.headerSection}>
                      <View style={{ marginBottom: dimensions[0.5] }}>
                        <EyeIcon
                          color={colors.primary.yaleBlue}
                          fillColor={colors.primary.blueShadesBlue_9}
                          size={dimensions[3]}
                        />
                      </View>
                      <StyledText style={styles.headerText} variant="c1-m">
                        {item.pokeSuggestionMeta.lastViewedStr}
                      </StyledText>
                    </View>
                  )}

                  <ImageBackground
                    source={{
                      uri:
                        item?.otherUserProfile?.userMedia?.[0]?.photoUrl ?? '',
                    }}
                    style={[
                      styles.imageBackground,
                      // !item.matchProfileHighlights?.length &&
                      // !item.otherUserProfile?.activityStatus &&
                      {
                        height: 240 + 32,
                      },
                    ]}
                  >
                    <LinearGradient
                      end={[0, 0]}
                      locations={[0.0145, 0.1369, 0.2038, 0.254, 1]}
                      start={[0, 1]}
                      style={{ flex: 1 }}
                      colors={[
                        '#000000FF',
                        '#00000099',
                        '#00000033',
                        '#00000000',
                        '#00000000',
                      ]}
                    >
                      <>
                        <View style={styles.imageSpacer} />
                        <View style={styles.pokedYouNameContainer}>
                          <StyledText style={styles.nameText} variant="h3">
                            {item.otherUserProfile.firstName},{' '}
                            {getAge(new Date(item.otherUserProfile.dob))}
                          </StyledText>
                          <FastImage
                            source={require('@images/profile-verification-screen/verified-icon.webp')}
                          />
                        </View>

                        <ScrollView
                          horizontal
                          nestedScrollEnabled
                          contentContainerStyle={styles.tagsScrollContent}
                          scrollEventThrottle={16}
                          showsHorizontalScrollIndicator={false}
                          style={{ flexGrow: 0 }}
                        >
                          {!!item.otherUserProfile?.activityStatus && (
                            <ActiveTag
                              title={item.otherUserProfile.activityStatus || ''}
                            />
                          )}
                          {(item.matchProfileHighlights || []).map(
                            (_item, index) => {
                              return (
                                <Pressable
                                  key={_item.text}
                                  style={[
                                    styles.tagItem,
                                    !item.otherUserProfile?.activityStatus &&
                                    !index
                                      ? styles.tagItemFirst
                                      : styles.tagItemNotFirst,
                                    styles.pokedYouTagItemBlack,
                                    { height: 28 },
                                  ]}
                                >
                                  {!!_item.iconUrl && (
                                    <FastImage
                                      source={{ uri: _item.iconUrl }}
                                      style={{
                                        height: dimensions[3],
                                        width: dimensions[3],
                                      }}
                                    />
                                  )}
                                  <StyledText
                                    style={styles.tagText}
                                    variant="c1-m"
                                  >
                                    {_item.text}
                                  </StyledText>
                                </Pressable>
                              );
                            }
                          )}
                        </ScrollView>
                      </>
                      <View style={{ height: dimensions[3] }} />
                    </LinearGradient>
                  </ImageBackground>
                  <View style={styles.footerSection}>
                    <View style={styles.buttonContainer}>
                      <Pressable
                        style={{
                          padding: 4,
                          borderRadius: borderRadii.full,
                          borderColor: colors.divider.dividerWhiteDiv,
                          borderWidth: 1.35,
                        }}
                        onPress={() => onPressDismiss(item)}
                      >
                        <CrossIcon
                          color={colors.semantics.cinnamonRed}
                          size={18}
                        />
                      </Pressable>
                      <PrimaryButton
                        size={'lg'}
                        icon={
                          <FastImage
                            source={require('@images/poke/poke.webp')}
                            style={styles.pokeIcon}
                          />
                        }
                        label={
                          'Poke ' + getPronoun(item.otherUserProfile.gender)
                        }
                        onPress={() => {
                          onPressButton(item);
                        }}
                      />
                    </View>
                  </View>
                </View>
              </Pressable>
            );
          })}
        </ScrollView>
        <TouchableOpacity
          style={styles.knowMoreButton}
          onPress={onKnowMorePress}
        >
          <StyledText style={styles.knowMoreText} variant="b2-m">
            What{"'"}s Poke?
          </StyledText>
          <View
            style={{ marginTop: dimensions[0.5], marginLeft: dimensions[1] }}
          >
            <ArrowIcon color={colors.primary.yaleBlue} size={dimensions[3]} />
          </View>
        </TouchableOpacity>
      </LinearGradient>
      <CenterModal
        ref={centerModalref}
        wrapperStyle={{ paddingTop: dimensions[3] }}
      >
        <AboutPoke />
      </CenterModal>
    </View>
  );
});

export default ToPoke;

const HeaderBackgroundSvg = React.memo(() => {
  return (
    <Svg
      height={dimensions[10]}
      preserveAspectRatio="none"
      viewBox="0 0 1 1"
      width="100%"
    >
      <Path
        d="M 0,1 Q 0.5,0 1,1"
        fill={colors.background.white}
        strokeWidth={0.01}
      />
    </Svg>
  );
});

const ActiveTag = ({ title }: { title: string }) => {
  return (
    <Pressable
      style={[styles.tagItemFirst, styles.tagItem, styles.pokedYouTagItemBlack]}
    >
      <View style={styles.activeIndicatorDot} />
      <StyledText style={styles.tagText} variant="c1-m">
        {title}
      </StyledText>
    </Pressable>
  );
};
