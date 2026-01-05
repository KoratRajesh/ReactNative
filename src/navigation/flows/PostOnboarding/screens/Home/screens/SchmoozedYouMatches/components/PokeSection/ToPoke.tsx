import * as Haptics from 'expo-haptics';

import {
  ArrowIcon,
  BottomSheet,
  BottomSheetRef,
  CenterModal,
  CenterModalRef,
  ClockIcon,
  CrossIcon,
  EyeIcon,
  PrimaryButton,
  StyledText,
} from '@components';
import {
  CompositeScreenProps,
  useFocusEffect,
  useNavigation,
} from '@react-navigation/native';
import {
  Dimensions,
  FlatList,
  ImageBackground,
  Modal,
  Pressable,
  ScrollView,
  TouchableOpacity,
  View,
} from 'react-native';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { borderRadii, colors, dimensions } from '@foundation';
import { gradientColors, gradientProps, styles } from './styles';
import {
  usePokeFirstViewMutation,
  useSchmoozedYouMatchesV2,
} from '@hooks/matchData';
import { useSendPoke, useToPokeProfiles } from '@hooks/poke';

import AboutPoke from './AboutPoke';
import { AnalyticsManager } from '@managers';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import DismissPokeModal from './DismissPokeModal/DismissPokeModal';
import { EventEnum } from '@managers';
import FastImage from '@d11/react-native-fast-image';
import { Gender } from '@types';
import { HomeScreenTabParamList } from '@navigation/flows/PostOnboarding/screens';
import { LinearGradient } from 'expo-linear-gradient';
import { MatchProfile } from '@api/v3/matches/types';
import { MetaInfoStorageKeys } from '@storage/keys';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import PokeTimerInfo from './PokeTimerInfo/PokeTimerInfo';
import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';
import { TimeTrackerQueryData } from '@hooks';
import { getAge } from '@utils';
import { primitiveStorage } from '@storage';
import { useViewProfileMutation } from '@hooks/userDetails';

type Props = CompositeScreenProps<
  BottomTabScreenProps<HomeScreenTabParamList, 'MemeSwipe'>,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;
type NavigationProp = Props['navigation'];

const COLOR = '#093B5D';

const ToPoke = React.memo(({ heading }: { heading?: string }) => {
  const centerModalref = useRef<CenterModalRef>(null);
  const { data: matches } = useSchmoozedYouMatchesV2();
  const { mutate: viewProfileMutate } = useViewProfileMutation({});
  const { mutate: pokeFirstViewMutate } = usePokeFirstViewMutation({});
  const navigation = useNavigation<NavigationProp>();
  const { data: pokeProfilesData, isLoading } = useToPokeProfiles();
  const { mutate: sendPokeMutate } = useSendPoke();
  const [totalTime, setTotalTime] = useState(0);
  const pokeProfiles = useMemo(
    () => pokeProfilesData?.suggestions ?? [],
    [pokeProfilesData]
  );
  const [dismissPokeModalData, setDismissPokeModalData] = useState<{
    openModal: boolean;
    item: MatchProfile | null;
  }>({ openModal: false, item: null });

  const viewabilityConfig = useRef({
    minimumViewTime: 100,
    itemVisiblePercentThreshold: 50, // Item is considered visible when 50% is in viewport
  }).current;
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
          timeLeft: item.pokeSuggestionMeta?.fomoTimerRemainingSeconds,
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

  const onPressDismiss = useCallback((item: MatchProfile) => {
    // sendPokeMutate({
    //   otherUserId: item.otherUserProfile.userId,
    //   isHidden: true,
    // });
    setDismissPokeModalData({ openModal: true, item });
  }, []);

  const pokeTimerBottomSheetRef = useRef<BottomSheetRef>(null);
  const onViewableItemsChanged = useCallback(
    ({
      viewableItems,
    }: {
      viewableItems: Array<{ item: MatchProfile; index: number | null }>;
    }) => {
      // This callback is triggered when items enter or leave the viewport
      // viewableItems contains all items currently visible in the viewport
      const ids =
        primitiveStorage.getString(MetaInfoStorageKeys.PokeMiniViewIds) ?? '[]';
      const idsArray = JSON.parse(ids) as number[];
      // Example: Track which items are visible
      viewableItems.forEach(({ item, index }) => {
        if (
          item &&
          index !== null &&
          !idsArray.includes(item.otherUserProfile.userId)
        ) {
          idsArray.push(item.otherUserProfile.userId);

          viewProfileMutate({
            payload: {
              other_user_ids: [item.otherUserProfile.userId],
              flow_name: 'POKE_SUGGESTION_MINI_VIEW',
            },
          });
          if (item.pokeSuggestionMeta?.isFirstView) {
            pokeFirstViewMutate({
              payload: {
                user_ids: [item.otherUserProfile.userId],
              },
            });
          }
        }
        primitiveStorage.set(
          MetaInfoStorageKeys.PokeMiniViewIds,
          JSON.stringify(idsArray)
        );
      });
    },
    [pokeFirstViewMutate, viewProfileMutate]
  );

  useEffect(() => {
    const ids =
      primitiveStorage.getString(MetaInfoStorageKeys.PokeMiniViewIds) ?? '[]';
    const idsArray = JSON.parse(ids) as number[];
    if (
      pokeProfiles &&
      pokeProfiles?.length > 0 &&
      !idsArray.includes(pokeProfiles?.[0]?.otherUserProfile?.userId ?? 0)
    ) {
      idsArray.push(pokeProfiles?.[0]?.otherUserProfile?.userId ?? 0);
      primitiveStorage.set(
        MetaInfoStorageKeys.PokeMiniViewIds,
        JSON.stringify(idsArray)
      );
      viewProfileMutate({
        payload: {
          other_user_ids: [pokeProfiles?.[0]?.otherUserProfile?.userId],
          flow_name: 'POKE_SUGGESTION_MINI_VIEW',
        },
      });
      if (pokeProfiles?.[0]?.pokeSuggestionMeta?.isFirstView) {
        pokeFirstViewMutate({
          payload: {
            user_ids: [pokeProfiles?.[0]?.otherUserProfile?.userId],
          },
        });
      }
    }
  }, [pokeFirstViewMutate, pokeProfiles, viewProfileMutate]);

  useFocusEffect(
    useCallback(() => {
      const prevData =
        primitiveStorage.getString(MetaInfoStorageKeys.SessionTimeInfo) ?? '{}';
      const prevDataObj: TimeTrackerQueryData = JSON.parse(prevData);
      const prevTime = prevDataObj.totalTime;
      setTotalTime(prevTime ?? 0);
    }, [setTotalTime])
  );

  const [cardWidth, setCardWidth] = useState(0);

  const [selectedItem, setSelectedItem] = useState<MatchProfile | null>(null);

  const onTimerPress = useCallback(
    (item: MatchProfile) => {
      setSelectedItem(item);
      AnalyticsManager.logEvent({
        eventType: EventEnum.SchmoozedYouScreen,
        eventName: 'Expiration time tooltip clicked',
        properties: {
          expiration_time: item.pokeSuggestionMeta?.fomoTimerRemainingSeconds,
        },
      });
      pokeTimerBottomSheetRef.current?.present();
    },
    [pokeTimerBottomSheetRef]
  );

  if (isLoading || !pokeProfiles?.length) {
    return null;
  }

  return (
    <View>
      {/* <HeaderBackgroundSvg /> */}

      <LinearGradient
        colors={gradientColors.main}
        {...gradientProps.main}
        style={styles.gradientContainer}
      >
        <StyledText style={styles.titleText} variant="h4-i">
          {heading || 'Saw you but didn’t react 🤔'}
        </StyledText>
        <View style={styles.spacer} />
        <FlatList
          horizontal
          data={pokeProfiles}
          showsHorizontalScrollIndicator={false}
          viewabilityConfig={viewabilityConfig}
          contentContainerStyle={{
            paddingHorizontal:
              cardWidth > 0
                ? (Dimensions.get('window').width - cardWidth) / 2
                : 20,
          }}
          keyExtractor={(item, index) =>
            item?.otherUserProfile?.bio +
            item?.otherUserProfile?.userId +
            index.toString()
          }
          renderItem={({ item }) => {
            if (!item) {
              return null;
            }

            return (
              <Pressable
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
                    <View
                      style={{
                        flexDirection: 'row',
                        width: '100%',

                        alignItems: 'center',
                        backgroundColor: colors.primary.blueShadesBlue_10,
                        paddingHorizontal: dimensions[2],
                        paddingVertical: dimensions[2],
                        marginBottom: 0.5,
                        borderTopRightRadius: borderRadii.md,
                        borderTopLeftRadius: borderRadii.md,
                      }}
                      onLayout={({ nativeEvent }) => {
                        setCardWidth(nativeEvent.layout.width);
                      }}
                    >
                      <View style={styles.headerSection}>
                        <View style={{ marginBottom: dimensions[0.5] }}>
                          <EyeIcon
                            color={'#95A4B2'}
                            fillColor={colors.primary.blueShadesBlue_9}
                            size={dimensions[3]}
                          />
                        </View>
                        <StyledText style={styles.headerText} variant="c1-m">
                          {item.pokeSuggestionMeta.lastViewedStr}
                        </StyledText>
                      </View>
                      <View style={{ flex: 1, minWidth: 8 }} />
                      <Pressable
                        style={{
                          paddingVertical: dimensions[1],
                          paddingHorizontal: dimensions[1],
                          flexDirection: 'row',
                          alignItems: 'center',
                          gap: dimensions[0.5],
                          backgroundColor: COLOR,
                          borderRadius: borderRadii.md,
                          borderColor: colors.background.tidalGreen,
                          borderWidth: 1,
                        }}
                        onPress={() => {
                          onTimerPress(item);
                        }}
                      >
                        <ClockIcon
                          color={colors.background.tidalGreen}
                          isWithGradient={false}
                          size={12}
                          strokeWidth={2}
                        />

                        <StyledText
                          style={{ color: colors.background.tidalGreen }}
                          variant="c1-m"
                        >
                          Expires in{' '}
                          {Math.floor(
                            (item.pokeSuggestionMeta.fomoTimerRemainingSeconds -
                              totalTime / 1000) /
                              3600
                          ) > 0
                            ? Math.max(
                                Math.floor(
                                  (item.pokeSuggestionMeta
                                    .fomoTimerRemainingSeconds -
                                    totalTime / 1000) /
                                    3600
                                ),
                                0
                              )
                            : Math.max(
                                Math.floor(
                                  (item.pokeSuggestionMeta
                                    .fomoTimerRemainingSeconds -
                                    totalTime / 1000) /
                                    60
                                ),
                                0
                              )}{' '}
                          {Math.floor(
                            (item.pokeSuggestionMeta.fomoTimerRemainingSeconds -
                              totalTime / 1000) /
                              3600
                          ) > 0
                            ? 'hrs'
                            : 'mins'}{' '}
                        </StyledText>
                      </Pressable>
                    </View>
                  )}

                  <ImageBackground
                    resizeMode="fill"
                    source={{
                      uri:
                        item?.otherUserProfile?.userMedia?.[0]?.photoUrl ?? '',
                    }}
                    style={[
                      styles.imageBackground,
                      // !item.matchProfileHighlights?.length &&
                      // !item.otherUserProfile?.activityStatus &&
                      { width: cardWidth },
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
                        style={styles.dismissButton}
                        onPress={() => onPressDismiss(item)}
                      >
                        <CrossIcon
                          color={colors.semantics.cinnamonRedRed_1}
                          size={18}
                        />
                      </Pressable>
                      <View style={{ flex: 1 }}>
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
                </View>
              </Pressable>
            );
          }}
          onViewableItemsChanged={onViewableItemsChanged}
        />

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
      <Modal transparent visible={dismissPokeModalData.openModal}>
        <DismissPokeModal
          onDismiss={() => {
            setDismissPokeModalData({ openModal: false, item: null });
          }}
          onPressNo={() => {
            setDismissPokeModalData({ openModal: false, item: null });
          }}
          onPressYes={() => {
            setDismissPokeModalData({
              openModal: false,
              item: dismissPokeModalData.item,
            });
            sendPokeMutate({
              otherUserId:
                dismissPokeModalData.item?.otherUserProfile.userId ?? 0,
              isHidden: true,
            });
          }}
        />
      </Modal>
      <BottomSheet ref={pokeTimerBottomSheetRef}>
        <PokeTimerInfo
          gender={selectedItem?.otherUserProfile.gender ?? 'Male'}
          name={selectedItem?.otherUserProfile.firstName ?? ''}
          profilePicUrl={
            selectedItem?.otherUserProfile.userMedia[0].photoUrl ?? ''
          }
          timeLeft={`${
            Math.floor(
              ((selectedItem?.pokeSuggestionMeta?.fomoTimerRemainingSeconds ??
                0) -
                totalTime / 1000) /
                3600
            ) > 0
              ? Math.max(
                  Math.floor(
                    ((selectedItem?.pokeSuggestionMeta
                      ?.fomoTimerRemainingSeconds ?? 0) -
                      totalTime / 1000) /
                      3600
                  ),
                  0
                )
              : Math.max(
                  Math.floor(
                    ((selectedItem?.pokeSuggestionMeta
                      ?.fomoTimerRemainingSeconds ?? 0) -
                      totalTime / 1000) /
                      60
                  ),
                  0
                )
          } ${
            Math.floor(
              ((selectedItem?.pokeSuggestionMeta?.fomoTimerRemainingSeconds ??
                0) -
                totalTime / 1000) /
                3600
            ) > 0
              ? 'hrs'
              : 'mins'
          }`}
          onOpenProfile={() => {
            console.log('onOpenProfile', selectedItem);
            if (!selectedItem) return;
            onPressButton(selectedItem);
            pokeTimerBottomSheetRef.current?.dismiss();
          }}
        />
      </BottomSheet>
    </View>
  );
});

export default ToPoke;

// const HeaderBackgroundSvg = React.memo(() => {
//   return (
//     <Svg
//       height={dimensions[10]}
//       preserveAspectRatio="none"
//       viewBox="0 0 1 1"
//       width="100%"
//     >
//       <Path
//         d="M 0,1 Q 0.5,0 1,1"
//         fill={colors.background.white}
//         strokeWidth={0.01}
//       />
//     </Svg>
//   );
// });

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
