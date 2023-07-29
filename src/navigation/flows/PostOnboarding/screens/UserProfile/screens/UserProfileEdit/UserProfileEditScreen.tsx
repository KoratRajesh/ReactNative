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
} from '@components';
import { Card } from './components';

import { ToastProvider, useQueryClient } from '@providers';

import styles from './styles';
import { dimensions, colors, borderRadii } from '@foundation';

import type { Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';
import { useUserDetailsQuery } from '@hooks';
import { useEffect, useState } from 'react';
import { convertBase100ToHex, QueryKeyGenerator } from '@utils';
import { UserProfile } from '@types';

const UserProfileEditScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingBottom: 0,
    paddingTop: Math.max(top, dimensions[12]),
  };

  const routeToProfileVerification = () => {
    navigation.navigate('ProfileVerification', {
      screen: 'VerificationInstructions',
    });
  };

  const navigateToPreviousScreen = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfile,
      eventName: 'Cross Button',
    });
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const { data } = useUserDetailsQuery({
    select: (data) => data.showVerificationModal,
    notifyOnChangeProps: ['data'],
  });
  const client = useQueryClient();
  useEffect(() => {
    console.log(data);
    if (data) {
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

            <View style={styles.innerWrapper}>
              {/* <ProfileProgressBar /> */}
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
      </BottomSheetProvider>
    </ToastProvider>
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
