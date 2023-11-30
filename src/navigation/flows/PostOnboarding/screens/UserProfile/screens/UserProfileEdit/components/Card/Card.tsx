import { useEffect, useRef, useState } from 'react';
import { Modal, View, Text, Pressable, Linking } from 'react-native';

import Animated from 'react-native-reanimated';

import { BaseButton, GenericModal, Show, StyledText } from '@components';
import {
  BingeListField,
  DatingIntentionField,
  DrinkingField,
  FieldRef,
  GenderField,
  HeightField,
  HometownField,
  LanguagesField,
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
import type { Props, RefMap } from './types';
import type { ExtraProfileSection } from '../../types';
import { AnalyticsManager, EventEnum } from '@managers';
import { PhotoGallery } from '../Fields/PhotoGallery';
import { ProfileVerificationTile } from '../ProfileVerificationTile';
import { borderRadii, colors, dimensions } from '@foundation';
import { convertBase100ToHex, QueryKeyGenerator } from '@utils';
import AnimatedLottieView from 'lottie-react-native';
import {
  useFetchInitData,
  useInitDataMutation,
  useUserDetailsQuery,
} from '@hooks';
import PhotoReinstateModal from '../PhotoReinstateModal';
import { useQueryClient } from '@providers';
import { UserProfile } from '@types';

const Card = ({
  routeToProfileVerification,
  navigateToEditArtistPreferences,
  navigateToWatchlistPreferences,
  routeToRejectedPose,
}: Props) => {
  const bingeListFieldRef = useRef<FieldRef>(null);
  const memesFieldRef = useRef<FieldRef>(null);
  const musicListFieldRef = useRef<FieldRef>(null);
  const photoDumpFieldRef = useRef<FieldRef>(null);
  const promptAnswerFieldRef = useRef<FieldRef>(null);
  const schoolFieldRef = useRef<FieldRef>(null);
  const workFieldRef = useRef<FieldRef>(null);

  const [isDisclaimerModalOpen, setIsDisclaimerModalOpen] = useState(false);

  const { data: config } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });
  const { mutate } = useInitDataMutation();

  const { data: user } = useUserDetailsQuery();

  const [showRejectedModal, setShowRejectedModal] = useState(false);
  const [showReinstateModal, setShowReinstateModal] = useState(false);

  const queryClient = useQueryClient();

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

  const refMap = {
    Memes: memesFieldRef,
    Music: musicListFieldRef,
    Photos: photoDumpFieldRef,
    Prompt: promptAnswerFieldRef,
    School: schoolFieldRef,
    Shows: bingeListFieldRef,
    Work: workFieldRef,
  } satisfies RefMap;
  const onPress = (label: ExtraProfileSection) => {
    const currentRef = refMap[label];

    switch (label) {
      case 'MUSIC':
        AnalyticsManager.logEvent({
          eventType: EventEnum.EditProfile,
          eventName: 'Edit Playlist Button',
        });
        break;
      case 'PROMPT':
        AnalyticsManager.logEvent({
          eventType: EventEnum.EditProfile,
          eventName: 'Edit Prompt Button',
        });
        break;
      case 'SHOWS':
        AnalyticsManager.logEvent({
          eventType: EventEnum.EditProfile,
          eventName: 'Edit Movies Button',
        });
    }

    currentRef.current?.onAddField();
  };

  return (
    <View style={styles.wrapper}>
      <Animated.ScrollView
        bounces={false}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.formWrapper}>
          <PhotoGallery />
          <Show
            when={['APPROVED', 'UNDER_REVIEW', 'CHALLENGED'].includes(
              user?.humanFaceReviewState ?? 'NA'
            )}
          >
            <ProfileVerificationTile
              onPress={() => {
                if (user?.hasAnySuccessfulProfileVerification) {
                  setShowRejectedModal(true);
                } else if (!!config && !config.verificationDisclaimerShown) {
                  setIsDisclaimerModalOpen(true);
                  mutate({ verificationDisclaimerShown: true });
                } else if (
                  user?.verificationState === 'REJECTED__POSE_NOT_MATCH'
                ) {
                  routeToRejectedPose();
                } else if (
                  user?.verificationState === 'REJECTED__FACE_NOT_MATCH'
                ) {
                  setShowRejectedModal(true);
                } else {
                  routeToProfileVerification();
                }
              }}
            />
          </Show>
          <View style={styles.sectionDivider} />
          <View style={{ gap: 20 }}>
            <StyledText variant="h4">Basic details</StyledText>
            <View style={styles.primaryDetailsWrapper}>
              <NameField />
              <View style={styles.divider} />
              <GenderField />
              <View style={styles.divider} />
              <PronounsField />
              <View style={styles.divider} />
              <WorkField />
              <View style={styles.divider} />
              <SchoolField />
              <View style={styles.divider} />
              <HometownField />
              <View style={styles.divider} />
              <LanguagesField />
            </View>
          </View>
          <View style={styles.sectionDivider} />
          <View style={{ gap: 20 }}>
            <StyledText variant="h4">More about me</StyledText>
            <View style={styles.primaryDetailsWrapper}>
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
          <View style={styles.sectionDivider} />
          <PromptsField />
          <View style={styles.sectionDivider} />
          <BingeListField
            ref={bingeListFieldRef}
            navigateToWatchlistPreferences={navigateToWatchlistPreferences}
          />
          <MusicListField
            ref={musicListFieldRef}
            navigateToEditArtistPreferences={navigateToEditArtistPreferences}
          />

          <UnfilledSections pressHandler={onPress} />
        </View>
      </Animated.ScrollView>
      <Modal transparent animationType="fade" visible={isDisclaimerModalOpen}>
        <ProfileVerificationDisclaimer
          onPressClose={() => {
            setIsDisclaimerModalOpen(false);
          }}
          onPressNavigate={() => {
            setIsDisclaimerModalOpen(false);
            routeToProfileVerification();
          }}
        />
      </Modal>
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
    </View>
  );
};

const ProfileVerificationDisclaimer = ({ onPressClose, onPressNavigate }) => {
  return (
    <Pressable
      style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.black + convertBase100ToHex(40),
        padding: 20,
      }}
      onPress={onPressClose}
    >
      <View
        style={{
          backgroundColor: colors.white,
          padding: 20,
          width: '100%',
          borderRadius: borderRadii['sm'],
          alignItems: 'center',
          gap: 20,
        }}
      >
        <AnimatedLottieView
          autoPlay
          source={require('@lottie/profile-verification/get-verified.json')}
          style={{
            width: 120,
            height: 120,
          }}
        />
        <StyledText variant="h3">Get Verified</StyledText>

        <View
          style={{
            padding: 12,
            backgroundColor: colors.coolMint3,
            flexDirection: 'row',
            borderRadius: borderRadii['sm'],
            justifyContent: 'center',
            alignItems: 'center',
            gap: dimensions[2],
          }}
        >
          <View
            style={{
              padding: 6,
              backgroundColor: colors.white,
              justifyContent: 'center',
              alignItems: 'center',
              alignContent: 'center',
              borderRadius: borderRadii['sm'],
            }}
          >
            <Text
              style={{
                alignSelf: 'center',
                fontSize: 20,
                lineHeight: 27,
              }}
            >
              🧲
            </Text>
          </View>
          <StyledText
            variant="b2-m"
            style={{
              flex: 1,
              flexWrap: 'wrap',
            }}
          >
            Schmoozers with verified profiles get more matches
          </StyledText>
        </View>
        <View
          style={{
            padding: 12,
            width: '100%',
            backgroundColor: colors.coolMint3,
            flexDirection: 'row',
            alignContent: 'center',
            justifyContent: 'center',
            alignItems: 'center',
            borderRadius: borderRadii['sm'],
            gap: dimensions[2],
          }}
        >
          <View
            style={{
              height: 40,
              padding: 6,
              backgroundColor: colors.white,
              justifyContent: 'center',
              alignItems: 'center',
              borderRadius: borderRadii['sm'],
            }}
          >
            <Text
              style={{
                alignSelf: 'center',
                fontSize: 22,
                lineHeight: 27,
                flex: 1,
                flexWrap: 'wrap',
              }}
            >
              🔒
            </Text>
          </View>
          <StyledText
            variant="b2-m"
            style={{
              flex: 1,
              flexWrap: 'wrap',
            }}
          >
            Verification selfie will be private and never shown in your profile
          </StyledText>
        </View>

        <Pressable
          onPress={async () => {
            await Linking.openURL('https://privacy-policy.schmooze.tech');
          }}
        >
          <StyledText style={{ color: colors.blueTypo }} variant="b2-m">
            View Privacy Policy {'>'}
          </StyledText>
        </Pressable>
        <View style={{ width: '100%' }}>
          <BaseButton
            label="Continue"
            size="lg"
            onPress={() => {
              onPressNavigate();
            }}
          />
        </View>
        {/* <Button title="Close" onPress={() => setModalVisible(false)} /> */}
      </View>
    </Pressable>
  );
};

export { ProfileVerificationDisclaimer };

export default Card;
