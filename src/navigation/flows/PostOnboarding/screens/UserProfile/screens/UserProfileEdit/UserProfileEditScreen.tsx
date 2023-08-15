import { Modal, Pressable, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import {
  BottomSheetProvider,
  CrossIcon,
  TopNavIconButton,
  ScreenFrame,
  StyledText,
  Toast,
  BaseButton,
  OutlinedText,
} from '@components';

import * as Haptics from 'expo-haptics';

import { Card, ProfileProgressBar } from './components';

import { ToastProvider, useQueryClient } from '@providers';

import styles from './styles';
import { dimensions, colors, borderRadii } from '@foundation';

import type { Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';
import {
  useFetchInitData,
  useInitDataMutation,
  useUserDetailsPercentComplete,
  useUserDetailsQuery,
} from '@hooks';
import { useEffect, useState } from 'react';
import { convertBase100ToHex, QueryKeyGenerator } from '@utils';
import { UserProfile } from '@types';
import { LinearGradient } from 'expo-linear-gradient';
import AnimatedLottieView from 'lottie-react-native';

const UserProfileEditScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingBottom: 0,
    paddingTop: Math.max(top, dimensions[12]),
  };

  const [isEarlyUserModalOpen, setIsEarlyUserModalOpen] = useState(false);

  const { data } = useUserDetailsQuery();

  const routeToProfileVerification = () => {
    if (data?.verificationState === 'REJECTED') {
      AnalyticsManager.logEvent({
        eventType: EventEnum.EditProfile,
        eventName: 'Retry Verification Button',
      });
    } else {
      AnalyticsManager.logEvent({
        eventType: EventEnum.EditProfile,
        eventName: 'Verify Profile Button',
      });
    }
    navigation.navigate('ProfileVerification', {
      screen: 'VerificationInstructions',
    });
  };

  const { mutateAsync } = useInitDataMutation();

  const navigateToPreviousScreen = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfile,
      eventName: 'Cross Button',
    });
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const { data: config } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });

  const { data: overallConfig } = useFetchInitData();

  const { percentComplete } = useUserDetailsPercentComplete();

  useEffect(() => {
    if (config) {
      console.log(config.earlyUserModalShown, percentComplete);
      if (!!config && !config.earlyUserModalShown && percentComplete == 100) {
        mutateAsync({ earlyUserModalShown: true });
        setIsEarlyUserModalOpen(true);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      }
    }
  }, [config, percentComplete, mutateAsync]);

  const client = useQueryClient();
  useEffect(() => {
    if (data?.showVerificationModal ?? false) {
      setIsModalOpen(true);
      client.setQueryData(QueryKeyGenerator.SelfUser(), (prev: UserProfile) => {
        return {
          ...prev,
          showVerificationModal: false,
        };
      });
    }
  }, [data, client]);

  const [isModalOpen, setIsModalOpen] = useState(false);

  // TODO: Move provider at the root entry point where all providers are defined.
  return (
    <ToastProvider toastComponent={Toast}>
      <BottomSheetProvider>
        <ScreenFrame>
          <View style={[styles.wrapper, wrapperStyle]}>
            <View style={styles.headerWrapper}>
              <View style={styles.titleWrapper}>
                <TopNavIconButton
                  size="md"
                  icon={
                    <CrossIcon color={colors.blueTypo} size={dimensions[4.5]} />
                  }
                  onPress={navigateToPreviousScreen}
                />
                <StyledText variant="h2">Edit Profile</StyledText>
              </View>
            </View>
            {(data?.badges?.length ?? 0) >
            0 ? null : overallConfig?.isEarlyUserFlowEnabled ? (
              <View style={styles.earlyUserBadgeWrapper}>
                <StyledText variant="b2-b">
                  Get your early user badge
                </StyledText>
                <StyledText
                  variant="c1-m"
                  style={{
                    color: colors.onyx,
                  }}
                >
                  Complete & verify your profile
                </StyledText>
                <Image
                  source={require('@images/user-profile-edit-screen/crown.webp')}
                  style={{
                    position: 'absolute',
                    right: 0,
                    bottom: 0,
                    height: dimensions[8],
                    width: dimensions[8],
                  }}
                />
              </View>
            ) : null}
            <View style={styles.innerWrapper}>
              <ProfileProgressBar />
              <Card routeToProfileVerification={routeToProfileVerification} />
            </View>
          </View>
        </ScreenFrame>
        <Modal
          transparent
          animationType="fade"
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
        <Modal
          transparent
          animationType="fade"
          visible={isEarlyUserModalOpen}
          onRequestClose={() => setIsEarlyUserModalOpen(false)}
        >
          <EarlyUserBadgeModal
            // onPressNavigate={routeToProfileVerification}
            onPressClose={() => {
              setIsEarlyUserModalOpen(false);
            }}
          />
        </Modal>
      </BottomSheetProvider>
    </ToastProvider>
  );
};

const EarlyUserBadgeModal = ({ onPressClose }) => {
  return (
    <Pressable
      style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.black + convertBase100ToHex(80),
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

          width: '100%',

          borderRadius: borderRadii['lg'],
        }}
      >
        <Image
          source={require('@images/user-profile-edit-screen/rays.webp')}
          style={{
            height: 200,
            width: '100%',
            position: 'absolute',
          }}
        />
        <View
          style={{
            width: '100%',
            gap: dimensions[2],
            padding: 20,
            alignItems: 'center',
          }}
        >
          <OutlinedText
            style={{
              marginTop: 70,
            }}
          >
            Congrats!
          </OutlinedText>
          <StyledText
            variant="h4"
            style={{
              textAlign: 'center',
            }}
          >{`Here's your badge, your matches can see it`}</StyledText>
          <View
            style={{
              borderColor: colors.flashWhiteExtraLight,
              borderStyle: 'dashed',
              borderWidth: 1,
              width: '100%',
              // height: 4,
              borderRadius: 1,

              // borderBottomWidth:0,
            }}
          />
          <View
            style={{
              width: '100%',
              borderRadius: 12,
            }}
          >
            <LinearGradient
              colors={['rgba(10, 87, 92, 1)', 'rgba(3, 32, 34, 1)']}
              style={{
                padding: 16,
                borderRadius: 12,
                flexDirection: 'row',
                gap: 8,
              }}
            >
              <Image
                source={require('@images/user-profile-edit-screen/premium-logo.webp')}
                style={{
                  height: 40,
                  width: 40,
                }}
              />
              <StyledText
                // eslint-disable-next-line react-native/no-color-literals
                style={{
                  color: '#F5FFD6',
                  flex: 1,
                  flexWrap: 'wrap',
                }}
              >{`You can now enjoy Schmooze Premium for free!`}</StyledText>
            </LinearGradient>
          </View>
          <StyledText
            variant="c1-m"
            style={{
              textAlign: 'center',
              color: colors.onyx,
            }}
          >
            👉️ Active from the day of launch
          </StyledText>
          <Image
            source={require('@images/user-profile-edit-screen/early-user-badge.webp')}
            style={{
              height: 108,
              width: 108,
              position: 'absolute',
              resizeMode: 'contain',
              top: -40,
            }}
          />
        </View>
      </View>
      <AnimatedLottieView
        autoPlay
        //  loop={false}
        source={require('@lottie/pre-launch/badge-celebration.json')}
        style={{
          position: 'absolute',
          height: 300,
          width: '100%',

          // backgroundColor: colors.red,
        }}
      />
    </Pressable>
  );
};

const VerificationResultModal = ({ onPressClose }) => {
  const { data: userMedia } = useUserDetailsQuery({
    select: (data) => data.userMedia,
    notifyOnChangeProps: ['data'],
  });

  const { width } = useWindowDimensions();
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
            padding: 20,
            marginTop: 20,
          }}
        />
        <Image
          source={require('@assets/images/profile-verification-screen/pending-icon.webp')}
          style={{
            position: 'absolute',
            right: 40,
            top: width - 120,
            height: 60,
            width: 60,
          }}
        />
        <StyledText
          variant="h3"
          style={{
            marginTop: 20,
          }}
        >
          Verification under review
        </StyledText>
        <StyledText
          variant="b2-m"
          style={{
            textAlign: 'center',
            marginTop: 8,
          }}
        >
          We are currently reviewing your video. This should take few minutes to
          verify
        </StyledText>
        <View style={{ width: '100%', marginTop: 20 }}>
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

export default UserProfileEditScreen;
