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
  LanguagesField,
  MemesField,
  MusicListField,
  NameField,
  PromptsField,
  PronounsField,
  ReligionField,
  SchoolField,
  SmokingField,
  WorkField,
} from '../Fields';
import { BottomModal, BottomModalRef, Show, StyledText } from '@components';
import type { EditCardRef, Props } from './types';
import { Modal, Pressable, View } from 'react-native';
import { QueryKeyGenerator, getAge } from '@utils';
import { colors, dimensions } from '@foundation';
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';

import { AddPhotoRef } from '../Fields/PhotoGallery/types';
import { CompleteProfileModal } from '../CompleteProfileModal';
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
import { InitData, UserProfile } from '@types';
import styles from './styles';
import { useQueryClient } from '@providers';
import {
  useFetchInitData,
  useToggleDatingIntentions,
  useUserDetailsQuery,
} from '@hooks';
import { DatingGoalsFlowType } from '../Fields/DatingIntention/types';

const toolTipTextMap = {
  verify: 'Verify your photo',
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
    },
    editCardRef
  ) => {
    const bingeListFieldRef = useRef<FieldRef>(null);
    const musicListFieldRef = useRef<FieldRef>(null);
    const galleryFieldRef = useRef<AddPhotoRef>(null);
    const hometownFieldRef = useRef<FieldRef>(null);
    const promptsFieldRef = useRef<FieldRef>(null);
    const languageFieldRef = useRef<FieldRef>(null);
    const datingIntentionFieldRef = useRef<DatingIntentionFieldRef>(null);

    const moreSectionViewRef = useRef<View>(null);
    const promptViewRef = useRef<View>(null);

    const [highlightMoreSection, setHighlightMoreSection] = useState(false);
    const faceUnmatchRef = useRef<BottomModalRef>(null);

    const [moreSectionsOffset, setMoreSectionsOffset] = useState({
      hasLoaded: false,
      y: 0,
    });
    const [workOffset, setWorkOffset] = useState(0);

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

    useEffect(() => {
      if (openProfileCompleteModal) {
        onPressFreeCompliments();
      }
    }, [openProfileCompleteModal]);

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
    }, [moreSectionsOffset.y, scrollTo, workOffset]);
    useEffect(() => {
      if (!firstTimeRef.current) return;
      if (!moreSectionsOffset.hasLoaded) return;
      if (scrollTo) {
        firstTimeRef.current = false;
        scrollToSection();
      }
    }, [moreSectionsOffset.hasLoaded, scrollTo, scrollToSection]);

    const refMap = {
      Shows: bingeListFieldRef,
      Music: musicListFieldRef,
    };
    const onPress = (label: ExtraProfileSection) => {
      const currentRef = refMap[label];

      currentRef.current?.onAddField();
    };
    const onPressFreeCompliments = () => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.CompleteProfilePrompt,
        eventName: 'Appeared',
      });
      setShowProfileCompleteModal(true);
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
      if (isVerificationOnHault) {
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
          scrollViewRef.current?.scrollTo({
            y: moreSectionsOffset.y,
            animated: true,
          });
          setTimeout(() => {
            setHighlightMoreSection(true);
          }, 500);
          setTimeout(() => {
            setHighlightMoreSection(false);
          }, 1500);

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

    useImperativeHandle(
      editCardRef,
      () => {
        return {
          onAddPhotos: (flow) => galleryFieldRef.current?.onAddPhotos(flow),
          onOpenDatingIntention: () =>
            datingIntentionFieldRef.current?.openSelectionSheet(
              DatingGoalsFlowType.notification
            ),
        };
      },
      []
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
              <Pressable
                style={{ paddingHorizontal: 20 }}
                onPress={onPressFreeCompliments}
              >
                <FreePremiumCard />
              </Pressable>
            </Show>
            <PhotoGallery ref={galleryFieldRef} />
            <View style={{ paddingHorizontal: 20, gap: dimensions[7] }}>
              <Show
                when={['APPROVED', 'UNDER_REVIEW', 'CHALLENGED'].includes(
                  user?.humanFaceReviewState ?? 'NA'
                )}
              >
                <>
                  <MoreOptionsTip scrollTo={scrollTo} section="verify" />
                  <ProfileVerificationTile onPress={onPressVerificationTile} />
                </>
              </Show>
              <View style={styles.sectionDivider} />
              <View
                style={{ gap: 20 }}
                onLayout={(e) => {
                  setWorkOffset(e.nativeEvent.layout.y);
                }}
              >
                <MoreOptionsTip
                  scrollTo={scrollTo}
                  section="profession,hometown"
                />
                <StyledText variant="h4">Basic details</StyledText>
                <View style={styles.primaryDetailsWrapper}>
                  <NameField />
                  <View style={styles.divider} />
                  <GenderField navigateToCSChatRoom={navigateToCSChatRoom} />
                  <View style={styles.divider} />
                  <PronounsField />
                  <Show when={!isUnderAge}>
                    <>
                      <View style={styles.divider} />

                      <WorkField />
                    </>
                  </Show>
                  <View style={styles.divider} />
                  <SchoolField isUnderAge={isUnderAge} />
                  <View style={styles.divider} />
                  <HometownField ref={hometownFieldRef} />
                  <View style={styles.divider} />
                  <LanguagesField ref={languageFieldRef} />
                  <View style={styles.divider} />
                  <DatingIntentionField ref={datingIntentionFieldRef} />
                </View>
              </View>
              <Show when={!isUnderAge}>
                <>
                  <View style={styles.sectionDivider} />
                  <MoreOptionsTip scrollTo={scrollTo} section="aboutMe" />
                  <View
                    ref={moreSectionViewRef}
                    style={{ gap: 20 }}
                    onLayout={(e) => {
                      setMoreSectionsOffset({
                        y: e.nativeEvent.layout.y,
                        hasLoaded: true,
                      });
                    }}
                  >
                    <StyledText variant="h4">More about me</StyledText>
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
                      <ReligionField />
                      <View style={styles.divider} />
                      <HeightField />
                      <View style={styles.divider} />
                      <DrinkingField />
                      <View style={styles.divider} />
                      <SmokingField />
                    </View>
                  </View>
                </>
              </Show>
              <View ref={promptViewRef} style={styles.sectionDivider} />
              <MoreOptionsTip scrollTo={scrollTo} section="prompts" />
              <PromptsField ref={promptsFieldRef} />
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
            profilePhoto={user?.userMedia[0].photoUrl ?? ''}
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
}: {
  scrollTo?: EditProfileSectionEnum;
  section: string;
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

        <View style={styles.tipWrapper}>
          <Tip
            color={colors.common.black}
            size={dimensions[3]}
            tipPosition="down"
          />
        </View>
      </Animated.View>
    </Show>
  );
};
