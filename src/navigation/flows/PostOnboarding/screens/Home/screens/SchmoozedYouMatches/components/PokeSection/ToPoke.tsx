import {
  ArrowIcon,
  CenterModal,
  CenterModalRef,
  EyeIcon,
  PrimaryButton,
  StyledText,
} from '@components';
import * as Haptics from 'expo-haptics';
import FastImage from '@d11/react-native-fast-image';
import { colors, dimensions } from '@foundation';
import React, { useCallback, useEffect, useRef } from 'react';
import {
  ImageBackground,
  Pressable,
  ScrollView,
  TouchableOpacity,
  View,
} from 'react-native';
import { Path, Svg } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import { styles, gradientColors, gradientProps } from './styles';
import { useToPokeProfiles } from '@hooks/poke';
import { MatchProfile } from '@api/v3/matches/types';
import { AnalyticsManager } from '@managers';
import { EventEnum } from '@managers';
import { CompositeScreenProps, useNavigation } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { HomeScreenTabParamList } from '@navigation/flows/PostOnboarding/screens';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';
import { getAge } from '@utils';
import { useViewProfileMutation } from '@hooks/userDetails';
import AboutPoke from './AboutPoke';
import { useSchmoozedYouMatchesV2 } from '@hooks/matchData';
import { useFetchInitData } from '@hooks';
import { Gender } from '@types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<HomeScreenTabParamList, 'MemeSwipe'>,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;
type NavigationProp = Props['navigation'];
const ToPoke = React.memo(() => {
  const centerModalref = useRef<CenterModalRef>(null);
  const { data: initData } = useFetchInitData();
  const { data: matches } = useSchmoozedYouMatchesV2();
  const { calculateActualNewIds, mutate: viewProfileMutate } =
    useViewProfileMutation({});
  const navigation = useNavigation<NavigationProp>();
  const { data: pokeProfiles, isLoading } = useToPokeProfiles();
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
          gender: initData.gender,
        },
      });
      navigation.navigate('PokeProfile', {
        type: 'pending',
        parent: 'meme-swipe',
        pokeProfile: item,
      });
    },
    [
      initData.gender,
      matches?.totalSyMatchesCount,
      navigation,
      pokeProfiles?.length,
    ]
  );

  const onKnowMorePress = useCallback(() => {
    centerModalref.current?.present();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    AnalyticsManager.logEvent({
      eventType: EventEnum.SchmoozedYouScreen,
      eventName: 'Know more',
      properties: {
        gender: initData.gender,
      },
    });
  }, [initData.gender]);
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
          Saw you but didn’t react 🤔
        </StyledText>
        <View style={styles.spacer} />
        <ScrollView
          horizontal
          contentContainerStyle={styles.horizontalScrollContent}
          showsHorizontalScrollIndicator={false}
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
                style={styles.cardContainer}
                onPress={() => {
                  onPressButton(item);
                }}
              >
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
                  style={styles.imageBackground}
                  source={{
                    uri: item?.otherUserProfile?.userMedia?.[0]?.photoUrl ?? '',
                  }}
                >
                  <LinearGradient
                    {...gradientProps.image}
                    colors={gradientColors.image}
                    style={styles.imageGradient}
                  >
                    <View style={styles.imageSpacer} />
                    <View style={styles.nameSection}>
                      <StyledText style={styles.nameText} variant="h3">
                        {item?.otherUserProfile?.firstName},{' '}
                        {getAge(
                          new Date(item?.otherUserProfile?.dob || Date.now)
                        )}
                      </StyledText>
                      <FastImage
                        source={require('@images/profile-verification-screen/verified-icon.webp')}
                      />
                    </View>
                  </LinearGradient>
                </ImageBackground>
                {/* footer section */}
                <View style={styles.footerSection}>
                  {!!item.pokeSuggestionMeta?.profileHighlights?.length && (
                    <ScrollView
                      horizontal
                      nestedScrollEnabled
                      contentContainerStyle={styles.tagsScrollContent}
                      scrollEventThrottle={16}
                      showsHorizontalScrollIndicator={false}
                    >
                      {item.pokeSuggestionMeta.profileHighlights.map(
                        (item, index) => {
                          return (
                            <Pressable
                              key={`tag-${item.text}`}
                              style={[
                                styles.tagItem,
                                !index
                                  ? styles.tagItemFirst
                                  : styles.tagItemNotFirst,
                              ]}
                            >
                              {!!item.iconUrl && (
                                <FastImage
                                  source={{ uri: item.iconUrl }}
                                  style={{
                                    height: item?.text
                                      ?.toLowerCase()
                                      ?.includes('active')
                                      ? dimensions[3 / 2]
                                      : dimensions[3],
                                    resizeMode: 'contain',
                                    width: item?.text
                                      ?.toLowerCase()
                                      ?.includes('active')
                                      ? dimensions[3 / 2]
                                      : dimensions[3],
                                    marginRight: dimensions[1],
                                  }}
                                />
                              )}
                              <StyledText style={styles.tagText} variant="c1-m">
                                {item.text}
                              </StyledText>
                            </Pressable>
                          );
                        }
                      )}
                    </ScrollView>
                  )}
                  <View style={styles.buttonContainer}>
                    <PrimaryButton
                      label={'Poke ' + getPronoun(item.otherUserProfile.gender)}
                      size={'lg'}
                      icon={
                        <FastImage
                          source={require('@images/poke/poke.webp')}
                          style={styles.pokeIcon}
                        />
                      }
                      onPress={() => {
                        onPressButton(item);
                      }}
                    />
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
