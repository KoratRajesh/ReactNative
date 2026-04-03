import { EditCardRef, Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import {
  BingeListField,
  DatingIntentionField,
  DatingIntentionFieldRef,
  DrinkingField,
  FieldRef,
  GenderField,
  HeightField,
  HometownField,
  InterestsField,
  LanguagesField,
  MemesField,
  MusicListField,
  NameField,
  PersonalityInsightsField,
  PromptsField,
  PronounsField,
  ReligionField,
  SchoolField,
  SmokingField,
  WorkField,
  ZodiacSignField,
} from '../Fields';
import { BottomModal, BottomModalRef, Show, StyledText } from '@components';
import { InitData, UserProfile } from '@types';
import { Modal, Pressable, View } from 'react-native';
import { QueryKeyGenerator, getAge } from '@utils';
import { colors, dimensions } from '@foundation';
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  useAiProfileFeatureStatus,
  useAiProfileVisibilityBits,
  useFetchInitData,
  useToggleDatingIntentions,
  useUserDetailsQuery,
} from '@hooks';

import { AddPhotoRef } from '../Fields/PhotoGallery/types';
import { CompleteProfileModal } from '../CompleteProfileModal';
import { DatingGoalsFlowType } from '../Fields/DatingIntention/types';
import { EditProfileSectionEnum } from '../../../../types';
import type { ExtraProfileSection } from '../../types';
import FaceUnmatchModal from '../FaceUnmatchModal';
import FreePremiumCard from '../FreePremiumCard';
import { PhotoGallery } from '../Fields/PhotoGallery';
import PhotoReinstateModal from '../PhotoReinstateModal';
import { ProfileVerificationTile } from '../ProfileVerificationTile';
import { RefreshControl } from 'react-native-gesture-handler';
import Tip from '@components/oasis/Tooltip/Tip';
import UnfilledSections from '../UnfilledSections';
import styles from './styles';
import { useQueryClient } from '@providers';
import BioWidget from '../Fields/BioWidget';
import { useNavigation } from '@react-navigation/native';
import { EditProfileNavigationProp } from '../../types';

const toolTipTextMap = {
  verify: 'Click here to verify yourself', //'Verify your photo',
  profession: 'Fill your basic details here',
  aboutMe: 'Fill your extra details here',
  prompts: 'Fill your prompts here',
  hometown: 'Fill your basic details here',
  artists: 'Add your interests here',
  bingelist: 'Add your interests here',
};

const Card = forwardRef<EditCardRef, Props>(
  (
    {
      routeToProfileVerification,
      navigateToEditArtistPreferences,
      navigateToWatchlistPreferences,
      navigateToCSChatRoom,
      routeToRejectedPose,
      openProfileCompleteModal,
      scrollTo,
      navigateToAllInsights,
      navigateToInsightsMainScreen,
      navigateToAddYourInterests,
      isFromForceVerification,
    },
    editCardRef
  ) => {
    const navigation = useNavigation<EditProfileNavigationProp>();

    const personalityInsightsFieldRef = useRef<FieldRef>(null);
    const interestsFieldRef = useRef<FieldRef>(null);
    const bingeListFieldRef = useRef<FieldRef>(null);
    const musicListFieldRef = useRef<FieldRef>(null);
    const galleryFieldRef = useRef<AddPhotoRef>(null);
    const hometownFieldRef = useRef<FieldRef>(null);
    const promptsFieldRef = useRef<FieldRef>(null);
    const languageFieldRef = useRef<FieldRef>(null);
    const pronounsFieldRef = useRef<FieldRef>(null);
    const workFieldRef = useRef<FieldRef>(null);
    const schoolFieldRef = useRef<FieldRef>(null);
    const datingIntentionFieldRef = useRef<DatingIntentionFieldRef>(null);

    const religionFieldRef = useRef<FieldRef>(null);
    const heightFieldRef = useRef<FieldRef>(null);
    const drinkingFieldRef = useRef<FieldRef>(null);
    const smokingFieldRef = useRef<FieldRef>(null);
    const zodiacSignFieldRef = useRef<FieldRef>(null);

    const moreSectionViewRef = useRef<View>(null);
    const promptViewRef = useRef<View>(null);

    const [highlightMoreSection, setHighlightMoreSection] = useState(false);
    const faceUnmatchRef = useRef<BottomModalRef>(null);

    const [moreSectionsOffset, setMoreSectionsOffset] = useState({
      hasLoaded: false,
      y: 0,
    });
    const [interestsOffset, setInterestsOffset] = useState(0);
    const [workOffset, setWorkOffset] = useState(0);
    const [insightsOffset, setInsightsOffset] = useState({
      hasLoaded: false,
      y: 0,
      height: 0,
    });

    const { data: user, isRefetching, refetch } = useUserDetailsQuery();

    const scrollViewRef = useRef<Animated.ScrollView>(null);
    const [showReinstateModal, setShowReinstateModal] = useState(false);
    const [showProfileCompleteModal, setShowProfileCompleteModal] =
      useState(false);

    const queryClient = useQueryClient();
    const isUnderAge = (getAge(user?.dob ?? new Date()) ?? 0) < 18;

    const { data: showUpdateDatingIntentionsSheet } = useFetchInitData({
      select: (data) => data.showUpdateDatingIntentionsBottomSheet,
    });
    const { mutateAsync } = useToggleDatingIntentions({});
    const { aiProfileAssistantAvailable } = useAiProfileFeatureStatus();
    const isShowUploadPhotos =
      aiProfileAssistantAvailable && user && (user?.userMedia?.length ?? 0) < 4;
    const isAddPrompt = user && (user?.bioPromptResponses?.length ?? 0) < 2;

    const { data: profileCreatedAt } = useUserDetailsQuery({
      select: (data) => data.profileCreatedAt,
    });
    const { data: prev_belief } = useUserDetailsQuery({
      select: (data) => data.religiousBelief,
    });
    const user_type = useMemo(() => {
      if (!profileCreatedAt) return 'new';
      const createdTimestamp = Date.parse(profileCreatedAt);
      if (isNaN(createdTimestamp)) return 'new';
      const isCreatedBeforeDec5 = createdTimestamp < Date.UTC(2025, 11, 5);
      return isCreatedBeforeDec5 ? 'old' : 'new';
    }, [profileCreatedAt]);
    const {
      isAiForProfileVisible,
      isAiTagOnPromptVisible,
      isAiTagOnPhotosVisible,
    } = useAiProfileVisibilityBits();
    const onPressFreeCompliments = useCallback(() => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.EditProfile,
        eventName: 'Complete Profile Nudge Clicked',
        properties: {
          user_type,
          prev_belief,
        },
      });
      AnalyticsManager.logEvent({
        eventType: EventEnum.CompleteProfilePrompt,
        eventName: 'Appeared',
        properties: {
          is_ai_tag_visible: isShowUploadPhotos || isAddPrompt,
          ai_photo_picker_cta_visible: isShowUploadPhotos,
          ai_prompt_cta_visible: isAddPrompt,

          user_type,
          prev_belief,
          is_ai_for_profile_visible: isAiForProfileVisible,
          is_ai_tag_on_prompt_visible: isAiTagOnPromptVisible,
          is_ai_tag_on_photos_visible: isAiTagOnPhotosVisible,
        },
      });
      setShowProfileCompleteModal(true);
    }, [
      isAddPrompt,
      isAiForProfileVisible,
      isAiTagOnPhotosVisible,
      isAiTagOnPromptVisible,
      isShowUploadPhotos,
      prev_belief,
      user_type,
    ]);

    useEffect(() => {
      if (openProfileCompleteModal) {
        onPressFreeCompliments();
      }
    }, [onPressFreeCompliments, openProfileCompleteModal]);

    useEffect(() => {
      if (user?.verificationState === 'OLD_PROFILE_PHOTO_REINSTATED') {
        setShowReinstateModal(true);
        queryClient.setQueriesData(
          QueryKeyGenerator.SelfUser(),
          (prevData: UserProfile) => {
            return {
              ...prevData,
              verificationState: 'VERIFIED',
            };
          }
        );
      } else if (
        user?.verificationState === 'REJECTED__FACE_NOT_MATCH' &&
        user.showVerificationModal
      ) {
        faceUnmatchRef.current?.present();
        AnalyticsManager.logEvent({
          eventType: EventEnum.VerificationFailedPrompt,
          eventName: 'Appeared',
          properties: {
            reason_of_failure: 'face_not_match',
          },
        });
        queryClient.setQueryData(
          QueryKeyGenerator.SelfUser(),
          (profile: UserProfile) => {
            return {
              ...profile,
              showVerificationModal: false,
            };
          }
        );
      }
    }, [queryClient, user]);

    const setDatingIntentionsBottomSheetShown = useCallback(async () => {
      await mutateAsync({});
      queryClient.setQueryData(
        QueryKeyGenerator.InitData(),
        (data: InitData) => {
          return {
            ...data,
            showUpdateDatingIntentionsBottomSheet: false,
          };
        }
      );
    }, [mutateAsync, queryClient]);

    useEffect(() => {
      if (showUpdateDatingIntentionsSheet) {
        AnalyticsManager.logEvent({
          eventType: EventEnum.DatingGoals,
          eventName: 'DG Update received',
        });
        datingIntentionFieldRef.current?.openSelectionSheet(
          DatingGoalsFlowType.update
        );
        setDatingIntentionsBottomSheetShown();
      }
    }, [setDatingIntentionsBottomSheetShown, showUpdateDatingIntentionsSheet]);

    const firstTimeRef = useRef(true);
    const scrollToSection = useCallback(() => {
      switch (scrollTo) {
        case 'prompts':
          promptViewRef.current?.measure((_, __, ___, ____, _____, pageY) => {
            scrollViewRef.current?.scrollTo({
              y: pageY - 200,
              animated: true,
            });
          });
          break;
        case 'artists':
        case 'bingelist':
          scrollViewRef.current?.scrollToEnd({ animated: true });
          break;
        case 'insights':
          scrollViewRef.current?.scrollTo({
            y: insightsOffset.y + insightsOffset.height,
            animated: true,
          });
          break;
        case 'profession':
        case 'hometown':
          scrollViewRef.current?.scrollTo({
            y: workOffset - 200,
            animated: true,
          });
          break;
        case 'verify':
          scrollViewRef.current?.scrollTo({
            y: workOffset + 200,
            animated: true,
          });
          break;
        case 'interests':
          scrollViewRef.current?.scrollTo({
            y: interestsOffset + 200,
            animated: true,
          });
          break;
        case 'religiousBeliefs':
          scrollViewRef.current?.scrollTo({
            y: moreSectionsOffset.y + 200,
            animated: true,
          });
          break;
        case 'aboutMe':
          moreSectionViewRef.current?.measure(
            (_, __, ___, ____, _____, pageY) => {
              scrollViewRef.current?.scrollTo({
                y: pageY - 200,
                animated: true,
              });
            }
          );
          scrollViewRef.current?.scrollTo({
            y: moreSectionsOffset.y - 200,
            animated: true,
          });
          break;

        default:
          break;
      }
    }, [
      interestsOffset,
      insightsOffset,
      moreSectionsOffset.y,
      scrollTo,
      workOffset,
    ]);
    useEffect(() => {
      if (!firstTimeRef.current) return;
      if (!moreSectionsOffset.hasLoaded) return;
      if (scrollTo) {
        if (scrollTo === 'insights' && !insightsOffset.hasLoaded) return;
        firstTimeRef.current = false;
        scrollToSection();
      }
    }, [
      insightsOffset.hasLoaded,
      moreSectionsOffset.hasLoaded,
      scrollTo,
      scrollToSection,
    ]);

    const refMap = {
      Shows: bingeListFieldRef,
      Music: musicListFieldRef,
    };
    const onPress = (label: ExtraProfileSection) => {
      const currentRef = refMap[label];

      currentRef.current?.onAddField();
    };

    const onDismissProfileCompleteModal = () => {
      setShowProfileCompleteModal(false);
    };

    const onPressVerificationTile = () => {
      const retryVerificationAfterTs = user?.retryVerificationAfterTs ?? 0;
      const isVerificationOnHault =
        retryVerificationAfterTs > Date.now() &&
        ['NA', 'REJECTED__POSE_NOT_MATCH'].includes(
          user?.verificationState ?? ''
        );
      if (isVerificationOnHault || user?.verificationState === 'PLACEHOLDER') {
        return;
      } else if (user?.hasAnySuccessfulProfileVerification) {
        faceUnmatchRef.current?.present();
      } else if (user?.verificationState === 'REJECTED__POSE_NOT_MATCH') {
        routeToRejectedPose();
      } else if (user?.verificationState === 'REJECTED__FACE_NOT_MATCH') {
        faceUnmatchRef.current?.present();
      } else {
        routeToProfileVerification();
      }
    };
    const onPressProfileCompleteField = (field: string) => {
      setShowProfileCompleteModal(false);
      AnalyticsManager.logEvent({
        eventType: EventEnum.CompleteProfilePrompt,
        eventName: 'Selected Option',
        properties: {
          option: field,
          is_ai_tag_visible: isShowUploadPhotos || isAddPrompt,
          ai_photo_picker_cta_visible: isShowUploadPhotos,
          ai_prompt_cta_visible: isAddPrompt,
          user_type,
          prev_belief,
          is_ai_for_profile_visible: isAiForProfileVisible,
          is_ai_tag_on_prompt_visible: isAiTagOnPromptVisible,
          is_ai_tag_on_photos_visible: isAiTagOnPhotosVisible,
        },
      });
      switch (field) {
        case 'Gallery':
          galleryFieldRef.current?.onAddPhotos('normal');
          break;
        case 'Verification':
          onPressVerificationTile();
          break;
        case 'Hometown':
          hometownFieldRef.current?.onAddField();
          break;
        case 'DatingGoal':
          datingIntentionFieldRef.current?.openSelectionSheet(
            DatingGoalsFlowType.widget
          );
          break;
        case 'Bingelist':
          navigateToWatchlistPreferences();
          break;
        case 'Playlist':
          navigateToEditArtistPreferences();
          break;
        case 'Prompts':
          promptsFieldRef.current?.onAddField();
          break;
        case 'Languages':
          languageFieldRef.current?.onAddField();
          break;
        case 'More':
          openMoreAboutMeFields();
          break;
        case 'Bio':
          navigation.navigate('ProfileCompletion', { field: 'bio' });
          break;
        case 'Work/College':
          scrollViewRef.current?.scrollTo({
            y: workOffset + 200,
            animated: true,
          });
      }
    };
    const onPressFaceUnmatchCta = () => {
      faceUnmatchRef.current?.dismiss();
      setTimeout(() => {
        galleryFieldRef.current?.onAddPhotos('verification');
      }, 250);
    };

    /*const saveField = useCallback(
      (currentField: BasicDetailsFields) => {
        const fieldsSequence: BasicDetailsFields[] = [
          BasicDetailsFields.pronouns,
          BasicDetailsFields.work,
          BasicDetailsFields.school,
          BasicDetailsFields.hometown,
          BasicDetailsFields.datingIntentions,
        ];

        const executeWithDelay = (callback: () => void) => {
          setTimeout(callback, 1100);
        };

        const handleFieldAction = (field: BasicDetailsFields) => {
          switch (field) {
            case BasicDetailsFields.pronouns:
              if (!user?.pronouns?.length) {
                executeWithDelay(() => {
                  pronounsFieldRef?.current?.onAddField();
                });
                return true;
              }
              break;
            case BasicDetailsFields.work:
              if (!isUnderAge && !user?.work?.length) {
                executeWithDelay(() => {
                  workFieldRef?.current?.onAddField();
                });
                return true;
              }
              break;
            case BasicDetailsFields.school:
              if (!user?.school?.length) {
                executeWithDelay(() => {
                  schoolFieldRef?.current?.onAddField();
                });
                return true;
              }
              break;
            case BasicDetailsFields.hometown:
              if (!user?.hometown?.length) {
                executeWithDelay(() => {
                  hometownFieldRef?.current?.onAddField();
                });
                return true;
              }
              break;
            case BasicDetailsFields.datingIntentions:
              if (!user?.datingIntentions?.length) {
                executeWithDelay(() => {
                  datingIntentionFieldRef?.current?.openSelectionSheet(
                    DatingGoalsFlowType.normal
                  );
                });
                return true;
              }
              break;
            default:
              return false;
          }
          return false;
        };
        const currentFieldIndex = fieldsSequence.indexOf(currentField);
        if (currentFieldIndex !== -1) {
          for (let i = currentFieldIndex; i < fieldsSequence.length; i++) {
            const field = fieldsSequence[i];
            if (handleFieldAction(field)) {
              break;
            }
          }
        }
      },
      [
        isUnderAge,
        user?.pronouns?.length,
        user?.work?.length,
        user?.school?.length,
        user?.hometown?.length,
        user?.datingIntentions?.length,
      ]
    );

    const openMoreAboutMe = useCallback(
      (currentField: AboutMeFields) => {
        if (isUnderAge) return;
        const fieldsSequence: AboutMeFields[] = [
          AboutMeFields.religiousBelief,
          AboutMeFields.height,
          AboutMeFields.drinkingHabit,
          AboutMeFields.smokingHabit,
        ];
        const handleFieldAction = (field: AboutMeFields) => {
          switch (field) {
            case AboutMeFields.religiousBelief:
              if (!user?.religiousBelief?.length) return religionFieldRef;
              break;
            case AboutMeFields.height:
              if (!user?.height?.length) return heightFieldRef;
              break;
            case AboutMeFields.drinkingHabit:
              if (!user?.drinkingHabit?.length) return drinkingFieldRef;
              break;
            case AboutMeFields.smokingHabit:
              if (!user?.smokingHabit?.length) return smokingFieldRef;
              break;
          }
        };
        const currentFieldIndex = fieldsSequence.indexOf(currentField);
        if (currentFieldIndex !== -1) {
          for (let i = currentFieldIndex; i < fieldsSequence.length; i++) {
            const field = fieldsSequence[i];
            const nextFieldRef = handleFieldAction(field);
            if (nextFieldRef) {
              setTimeout(() => {
                nextFieldRef.current?.onAddField();
              }, 750);
              break;
            }
          }
        }
      },
      [
        isUnderAge,
        user?.religiousBelief,
        user?.height,
        user?.drinkingHabit,
        user?.smokingHabit,
      ]
    );*/

    const openMoreAboutMeFields = useCallback(() => {
      scrollViewRef.current?.scrollTo({
        y: moreSectionsOffset.y + 320,
        animated: true,
      });
      setTimeout(() => {
        setHighlightMoreSection(true);
        setTimeout(() => setHighlightMoreSection(false), 1000);
      }, 500);
      // openMoreAboutMe(AboutMeFields.religiousBelief);
      religionFieldRef?.current?.onAddField();
    }, [moreSectionsOffset.y]);

    useImperativeHandle(
      editCardRef,
      () => {
        return {
          onAddHometown: () => hometownFieldRef.current?.onAddField(),
          onAddPhotos: (flow) => galleryFieldRef.current?.onAddPhotos(flow),
          onAddAboutMe: () => openMoreAboutMeFields(),
          onAddPromt: () => promptsFieldRef.current?.onAddField(),
          onAddInterest: () => interestsFieldRef.current?.onAddField(),
          onOpenDatingIntention: () =>
            datingIntentionFieldRef.current?.openSelectionSheet(
              DatingGoalsFlowType.notification
            ),
          openReligiousBeliefs: () => religionFieldRef.current?.onAddField(),
        };
      },
      [openMoreAboutMeFields]
    );

    return (
      <View style={styles.wrapper}>
        <Animated.ScrollView
          ref={scrollViewRef}
          bounces={false}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={isRefetching} onRefresh={refetch} />
          }
        >
          <View style={styles.formWrapper}>
            <Show when={(user?.profileCompletionPercentage ?? 0) < 100}>
              <Pressable onPress={onPressFreeCompliments}>
                <FreePremiumCard />
              </Pressable>
            </Show>
            <PhotoGallery
              ref={galleryFieldRef}
              flow="edit-profile"
              isFromForceVerification={isFromForceVerification}
            />
            <View style={styles.insidewrapper}>
              <Show
                when={['APPROVED', 'UNDER_REVIEW', 'CHALLENGED'].includes(
                  user?.humanFaceReviewState ?? 'NA'
                )}
              >
                <>
                  <ProfileVerificationTile onPress={onPressVerificationTile} />
                  <MoreOptionsTip
                    position="up"
                    scrollTo={scrollTo}
                    section="verify"
                  />
                </>
              </Show>
              <View style={styles.sectionDivider} />
              <View
                style={styles.basicDetailsWrap}
                onLayout={(e) => {
                  setWorkOffset(e.nativeEvent.layout.y);
                }}
              >
                <MoreOptionsTip
                  scrollTo={scrollTo}
                  section="profession,hometown"
                />
                <StyledText style={styles.basicDetailsText} variant="h3">
                  Basic details
                </StyledText>
                <View style={styles.primaryDetailsWrapper}>
                  <NameField />
                  <View style={styles.divider} />
                  <GenderField navigateToCSChatRoom={navigateToCSChatRoom} />
                  <View style={styles.divider} />
                  <PronounsField ref={pronounsFieldRef} />
                  <Show when={!isUnderAge}>
                    <>
                      <View style={styles.divider} />
                      <WorkField
                        ref={workFieldRef}
                        onSave={() => {
                          // saveField(BasicDetailsFields.work);
                        }}
                      />
                    </>
                  </Show>
                  <View style={styles.divider} />
                  <SchoolField
                    ref={schoolFieldRef}
                    isUnderAge={isUnderAge}
                    onSave={() => {
                      // saveField(BasicDetailsFields.school);
                    }}
                  />
                  <View style={styles.divider} />
                  <HometownField
                    ref={hometownFieldRef}
                    onSave={() => {
                      // saveField(BasicDetailsFields.hometown);
                    }}
                  />
                  <View style={styles.divider} />
                  <LanguagesField ref={languageFieldRef} />
                  <View style={styles.divider} />
                  <DatingIntentionField ref={datingIntentionFieldRef} />
                </View>
              </View>
              <View ref={promptViewRef} style={styles.sectionDivider} />
              <MoreOptionsTip scrollTo={scrollTo} section="prompts" />
              <BioWidget isOpenProfileCompletion />
              <View ref={promptViewRef} style={styles.sectionDivider} />
              <PromptsField ref={promptsFieldRef} />
              <Show when={!isUnderAge}>
                <>
                  <View style={styles.sectionDivider} />
                  <MoreOptionsTip scrollTo={scrollTo} section="aboutMe" />
                  <View
                    ref={moreSectionViewRef}
                    style={styles.aboutMeWrap}
                    onLayout={(e) => {
                      setMoreSectionsOffset({
                        y: e.nativeEvent.layout.y,
                        hasLoaded: true,
                      });
                    }}
                  >
                    <StyledText style={styles.aboutMeText} variant="h3">
                      More about me
                    </StyledText>
                    <View
                      style={[
                        styles.primaryDetailsWrapper,
                        highlightMoreSection
                          ? {
                              borderColor: colors.semantics.cinnamonRed,
                              borderWidth: 1.2,
                            }
                          : {},
                      ]}
                    >
                      <ReligionField
                        ref={religionFieldRef}
                        onSave={() => {
                          // openMoreAboutMe(AboutMeFields.religiousBelief)
                        }}
                      />
                      <View style={styles.divider} />
                      <HeightField
                        ref={heightFieldRef}
                        onSave={() => {
                          // openMoreAboutMe(AboutMeFields.height)
                        }}
                      />
                      <View style={styles.divider} />
                      <DrinkingField
                        ref={drinkingFieldRef}
                        onSave={() => {
                          // openMoreAboutMe(AboutMeFields.drinkingHabit);
                        }}
                      />
                      <View style={styles.divider} />
                      <SmokingField
                        ref={smokingFieldRef}
                        onSave={() => {
                          // openMoreAboutMe(AboutMeFields.smokingHabit)
                        }}
                      />
                      <View style={styles.divider} />
                      <ZodiacSignField
                        ref={zodiacSignFieldRef}
                        onSave={() => {
                          // openMoreAboutMe(AboutMeFields.zodiacSign);
                        }}
                      />
                    </View>
                  </View>
                </>
              </Show>
              <View style={styles.sectionDivider} />
              <View
                onLayout={(e) => {
                  setInterestsOffset(e.nativeEvent.layout.y);
                }}
              >
                <InterestsField
                  ref={interestsFieldRef}
                  onAddYourInterests={navigateToAddYourInterests}
                />
              </View>
              <View
                onLayout={(e) => {
                  setInsightsOffset({
                    y: e.nativeEvent.layout.y,
                    hasLoaded: true,
                    height: e.nativeEvent.layout.height,
                  });
                }}
              >
                <PersonalityInsightsField
                  ref={personalityInsightsFieldRef}
                  onTapAddNewInsite={navigateToInsightsMainScreen}
                  onTapreorder={navigateToAllInsights}
                />
              </View>
              <View style={styles.sectionDivider} />
              <Show when={(user?.watchlist?.length ?? 0) > 0}>
                <MoreOptionsTip scrollTo={scrollTo} section="bingelist" />
              </Show>
              <BingeListField
                ref={bingeListFieldRef}
                navigateToWatchlistPreferences={navigateToWatchlistPreferences}
              />
              <Show when={(user?.artists?.length ?? 0) > 0}>
                <MoreOptionsTip scrollTo={scrollTo} section="artists" />
              </Show>
              <MusicListField
                ref={musicListFieldRef}
                navigateToEditArtistPreferences={
                  navigateToEditArtistPreferences
                }
              />
              <Show
                when={
                  (user?.artists?.length ?? 0) === 0 ||
                  (user?.watchlist?.length ?? 0) === 0
                }
              >
                <MoreOptionsTip
                  scrollTo={scrollTo}
                  section="bingelist,artists"
                />
              </Show>
              <UnfilledSections pressHandler={onPress} />
              <View style={styles.sectionDivider} />
              <MemesField />
            </View>
          </View>
        </Animated.ScrollView>
        <BottomModal ref={faceUnmatchRef}>
          <FaceUnmatchModal
            profilePhoto={user?.userMedia[0]?.photoUrl ?? ''}
            onSubmit={onPressFaceUnmatchCta}
          />
        </BottomModal>
        <Modal transparent animationType="fade" visible={showReinstateModal}>
          <PhotoReinstateModal
            onPressClose={() => {
              setShowReinstateModal(false);
            }}
          />
        </Modal>
        <Modal
          statusBarTranslucent
          transparent
          animationType="fade"
          visible={showProfileCompleteModal}
        >
          <CompleteProfileModal
            onDismiss={onDismissProfileCompleteModal}
            onPressField={onPressProfileCompleteField}
          />
        </Modal>
      </View>
    );
  }
);

export default Card;

const MoreOptionsTip = ({
  scrollTo,
  section,
  position = 'down',
}: {
  scrollTo?: EditProfileSectionEnum;
  section: string;
  position?: 'up' | 'down';
}) => {
  const [showTip, setShowTip] = useState(true);
  useEffect(() => {
    setTimeout(() => {
      setShowTip(false);
    }, 5000);
  }, []);
  return (
    <Show
      when={scrollTo && section.split(',').includes(scrollTo) ? showTip : false}
    >
      <Animated.View
        entering={FadeIn.duration(500)}
        exiting={FadeOut.duration(150)}
        style={styles.tooltipWrapper}
      >
        <View style={styles.toolTipTextWrapper}>
          <StyledText style={{ color: colors.common.white }}>
            {scrollTo ? toolTipTextMap[scrollTo] : 'Enter this field'}
          </StyledText>
        </View>

        <View
          style={[
            styles.tipWrapper,
            position === 'down'
              ? { bottom: -dimensions[3.5] }
              : { top: -dimensions[3.5] },
          ]}
        >
          <Tip
            color={colors.common.black}
            size={dimensions[3]}
            tipPosition={position}
          />
        </View>
      </Animated.View>
    </Show>
  );
};
