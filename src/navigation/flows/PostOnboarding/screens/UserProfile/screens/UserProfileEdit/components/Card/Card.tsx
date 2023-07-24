import { useRef, useState } from 'react';
import { Modal, TouchableOpacity, View, Text, Pressable } from 'react-native';
import { Image } from 'expo-image';
import Animated from 'react-native-reanimated';

import { BaseButton, StyledText } from '@components';
import {
  BingeListField,
  FieldRef,
  GenderField,
  MusicListField,
  PhotoDumpField,
  PromptAnswerField,
  PronounsField,
  SchoolField,
  WorkField,
} from '../Fields';

import UnfilledSections from '../UnfilledSections';

import styles from './styles';
import type { RefMap } from './types';
import type { ExtraProfileSection } from '../../types';
import { AnalyticsManager, EventEnum } from '@managers';
import { PhotoGallery } from '../Fields/PhotoGallery';
import { ProfileVerificationTile } from '../ProfileVerificationTile';
import { borderRadii, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import AnimatedLottieView from 'lottie-react-native';
import { useUserDetailsQuery } from '@hooks';

const Card = () => {
  const bingeListFieldRef = useRef<FieldRef>(null);
  const memesFieldRef = useRef<FieldRef>(null);
  const musicListFieldRef = useRef<FieldRef>(null);
  const photoDumpFieldRef = useRef<FieldRef>(null);
  const promptAnswerFieldRef = useRef<FieldRef>(null);
  const schoolFieldRef = useRef<FieldRef>(null);
  const workFieldRef = useRef<FieldRef>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);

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
      case 'MEMES':
        AnalyticsManager.logEvent({
          eventType: EventEnum.EditProfile,
          eventName: 'Edit Memes Button',
        });
        break;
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
        {/* <ProfilePic /> */}

        <View style={styles.formWrapper}>
          <PhotoGallery />
          <ProfileVerificationTile
            onPress={() => {
              setIsModalOpen(true);
            }}
          />
          <View style={styles.sectionDivider} />
          <StyledText variant="h4">Basic details</StyledText>
          <View style={styles.primaryDetailsWrapper}>
            {/* <NameAgeField /> */}

            <GenderField />
            <View style={styles.divider} />
            <PronounsField />
            <View style={styles.divider} />
            <SchoolField />
            <View style={styles.divider} />
            <WorkField />
          </View>
          <View style={styles.sectionDivider} />
          <StyledText variant="h4">About you</StyledText>
          <PhotoDumpField ref={photoDumpFieldRef} />
          <PromptAnswerField ref={promptAnswerFieldRef} />
          {/* <MemesField ref={memesFieldRef} /> */}
          {/* <SchoolField ref={schoolFieldRef} /> */}
          <BingeListField ref={bingeListFieldRef} />
          <MusicListField ref={musicListFieldRef} />

          <UnfilledSections pressHandler={onPress} />
        </View>
      </Animated.ScrollView>

      {/* <View style={styles.scrollIndicatorWrapper}>
        <ScrollIndicator scrollPercentProgress={scrollPercent} />
      </View> */}
      <Modal
        transparent
        visible={isModalOpen}
        onRequestClose={() => setIsModalOpen(false)}
      >
        <VerificationResultModal
          // onPressNavigate={routeToProfileVerification}
          onPressClose={() => {
            setIsModalOpen(false);
          }}
        />
      </Modal>
    </View>
  );
};

const VerificationResultModal = ({ onPressClose }) => {
  const { data: userMedia } = useUserDetailsQuery({
    select: (data) => data.userMedia,
    notifyOnChangeProps: ['data'],
  });
  if (!userMedia) {
    return <View />;
  }
  return (
    <Pressable
      style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.black + convertBase100ToHex(40),
        padding: 20,
      }}
      onPress={() => {
        console.log('onPressClose');
        onPressClose();
      }}
    >
      <View
        style={{
          backgroundColor: colors.white,
          padding: 20,
          width: '100%',
          borderRadius: borderRadii['sm'],
          alignItems: 'center',
          gap: 20,
          position: 'absolute',
          bottom: 40,
        }}
      >
        <Image
          source={userMedia[0].photoUrl}
          style={{
            width: '100%',
            aspectRatio: 1 / 1,
            borderRadius: borderRadii['full'],
          }}
        />
        <StyledText variant="h3">Verification Pending</StyledText>
        <StyledText variant="b2-m">
          We will notify you once your profile is verified
        </StyledText>
        <View style={{ width: '100%' }}>
          <BaseButton
            label="Continue"
            size="lg"
            onPress={() => {
              onPressClose();
            }}
          />
        </View>
        {/* <Button title="Close" onPress={() => setModalVisible(false)} /> */}
      </View>
    </Pressable>
  );
};

const ProfileVerificationDisclaimer = ({ onPressClose, onPressNavigate }) => {
  return (
    <TouchableOpacity
      style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.black + convertBase100ToHex(40),
        padding: 20,
      }}
      onPress={() => onPressClose}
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
            width: 80,
            height: 80,
          }}
        />
        <StyledText variant="h3">Get Verified</StyledText>

        <View
          style={{
            padding: 12,
            backgroundColor: colors.coolMint3,
            flexDirection: 'row',
            borderRadius: borderRadii['sm'],
            gap: dimensions[2],
          }}
        >
          <View
            style={{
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
                fontSize: 20,
                lineHeight: 27,
              }}
            >
              🧲
            </Text>
          </View>
          <StyledText>
            Having badge makes your profile appealing to other schmoozers
          </StyledText>
        </View>
        <View
          style={{
            padding: 12,
            backgroundColor: colors.coolMint3,
            flexDirection: 'row',
            borderRadius: borderRadii['sm'],
            gap: dimensions[2],
          }}
        >
          <View
            style={{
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
                fontSize: 20,
                lineHeight: 27,
                flex: 1,
                flexWrap: 'wrap',
              }}
            >
              🔒
            </Text>
          </View>
          <StyledText>
            Verification selfie will be private and never shared in your profile
          </StyledText>
        </View>

        <StyledText style={{ color: colors.blueTypo }} variant="b2-m">
          View Privacy Policy {'>'}
        </StyledText>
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
    </TouchableOpacity>
  );
};

export { ProfileVerificationDisclaimer };

export default Card;
