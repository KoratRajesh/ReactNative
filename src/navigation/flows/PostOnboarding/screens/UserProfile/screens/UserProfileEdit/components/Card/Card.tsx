import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { Modal, View, Pressable } from 'react-native';

import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import { GenericModal, Show, StyledText } from '@components';
import {
  BingeListField,
  DatingIntentionField,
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

import UnfilledSections from '../UnfilledSections';

import styles from './styles';
import type { EditCardRef, Props } from './types';
import type { ExtraProfileSection } from '../../types';
import { AnalyticsManager, EventEnum } from '@managers';
import { PhotoGallery } from '../Fields/PhotoGallery';
import { ProfileVerificationTile } from '../ProfileVerificationTile';

import { QueryKeyGenerator, getAge } from '@utils';

import { useUserDetailsQuery } from '@hooks';
import PhotoReinstateModal from '../PhotoReinstateModal';
import { useQueryClient } from '@providers';
import { UserProfile } from '@types';
import FreePremiumCard from '../FreePremiumCard';
import { CompleteProfileModal } from '../CompleteProfileModal';
import { colors, dimensions } from '@foundation';
import Tip from '@components/oasis/Tooltip/Tip';
import { EditProfileSectionEnum } from '../../../../types';
import { AddPhotoRef } from '../Fields/PhotoGallery/types';
import { RefreshControl } from 'react-native-gesture-handler';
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

    const moreSectionViewRef = useRef<View>(null);
    const promptViewRef = useRef<View>(null);

    const [highlightMoreSection, setHighlightMoreSection] = useState(false);

    const [moreSectionsOffset, setMoreSectionsOffset] = useState({
      hasLoaded: false,
      y: 0,
    });
    const [workOffset, setWorkOffset] = useState(0);

    const { data: user, isRefetching, refetch } = useUserDetailsQuery();

    const scrollViewRef = useRef<Animated.ScrollView>(null);

    const [showRejectedModal, setShowRejectedModal] = useState(false);
    const [showReinstateModal, setShowReinstateModal] = useState(false);
    const [showProfileCompleteModal, setShowProfileCompleteModal] =
      useState(false);

    const queryClient = useQueryClient();
    const isUnderAge = (getAge(user?.dob ?? new Date()) ?? 0) < 18;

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
        setShowRejectedModal(true);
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
      setShowProfileCompleteModal(true);
    };

    const onDismissProfileCompleteModal = () => {
      setShowProfileCompleteModal(false);
    };

    const onPressVerificationTile = () => {
      if (user?.hasAnySuccessfulProfileVerification) {
        routeToProfileVerification();
        setShowRejectedModal(true);
      } else if (user?.verificationState === 'REJECTED__POSE_NOT_MATCH') {
        routeToRejectedPose();
      } else if (user?.verificationState === 'REJECTED__FACE_NOT_MATCH') {
        setShowRejectedModal(true);
      } else {
        routeToProfileVerification();
      }
    };

    const onPressProfileCompleteField = (field: string) => {
      setShowProfileCompleteModal(false);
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

    useImperativeHandle(
      editCardRef,
      () => {
        return {
          onAddPhotos: (flow) => galleryFieldRef.current?.onAddPhotos(flow),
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
                  <ProfileVerificationTile
                    onPress={() => {
                      onPressVerificationTile();
                    }}
                  />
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
                  <GenderField />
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
                      <DatingIntentionField />
                      <View style={styles.divider} />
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
        <Modal transparent animationType="fade" visible={showRejectedModal}>
          <GenericModal
            isAlignedToBottom
            description="Ensure your face is clearly visible in one of the photos in your profile"
            mainHeading="Verification failed"
            imageSource={
              (user?.userMedia?.length ?? 0) > 0
                ? user?.userMedia[0].photoUrl
                : ''
            }
            onClose={() => {
              setShowRejectedModal(false);
            }}
          />
        </Modal>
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
          <Tip color={colors.common.black} size={dimensions[4.5]} />
        </View>
      </Animated.View>
    </Show>
  );
};
