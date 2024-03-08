import { useCallback, useEffect, useRef, useState } from 'react';
import { Modal, View } from 'react-native';
import {
  BottomSheet,
  BottomSheetRef,
  BackWithShaftIcon,
  MenuHorizontalIcon,
  OutlinedText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';

import styles from './styles';
import type { Props } from './types';
import MemeProfileOptionsModal from '../MemeProfileOptionsModal';
import { CreateHandleBottomSheet } from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileOverview/components';
import { useFetchUgcProfile, useUgcProfileMutation } from '@hooks';
import MemePrivacySheet from '../../../MemeTagging/components/MemePrivacySheet';
import Toast from 'react-native-toast-message';
import { AnalyticsManager, EventEnum } from '@managers';
import { useNavigation } from '@react-navigation/native';
import { MemeProfileNavigationProp } from '../../types';

const Header = ({ navigateToPrevScreen, tabIndex }: Props) => {
  const { data: ugcUser } = useFetchUgcProfile({
    select: (data) => data.ugcUser,
  });

  const { mutateAsync } = useUgcProfileMutation({});
  const navigation = useNavigation<MemeProfileNavigationProp>();

  const [privacySettings, setPrivacySettings] = useState<Set<number>>(
    new Set()
  );

  const [hasChangedUsername, setHasChangedUsername] = useState(false);

  const [isModalVisible, setIsModalVisible] = useState(false);
  const editHandleRef = useRef<BottomSheetRef>(null);
  const privacySheetRef = useRef<BottomSheetRef>(null);

  const presentEditHandleSheet = () => {
    setHasChangedUsername(false);
    closeModal();
    editHandleRef.current?.present();
    AnalyticsManager.logEvent({
      eventType: EventEnum.UGCMyMemeScreen,
      eventName: 'Edit handle',
      properties: {
        section: tabIndex === 0 ? 'Profile' : 'Memeverse',
      },
    });
  };

  const presentPrivacySheet = () => {
    closeModal();
    privacySheetRef.current?.present();
  };

  const closeModal = () => setIsModalVisible(false);
  const openModal = () => setIsModalVisible(true);

  const onPressMoreOptions = () => {
    openModal();
    AnalyticsManager.logEvent({
      eventType: EventEnum.UGCMyMemeScreen,
      eventName: 'Edit handle',
      properties: {
        section: tabIndex === 0 ? 'Profile' : 'Memeverse',
      },
    });
  };

  const onSuccess = () => {
    setHasChangedUsername(true);
    editHandleRef.current?.dismiss();
    closeModal();
  };

  const onDismissBottomSheet = () => {
    if (!hasChangedUsername) {
      openModal();
    }
  };

  const onChange = useCallback(
    (id: number) => {
      const newPrivacySettings = new Set(privacySettings);
      if (newPrivacySettings.has(id)) {
        if (privacySettings.size === 1) {
          Toast.show({
            bottomOffset: 64,
            position: 'bottom',
            type: 'infoToast',
            props: {
              text1: `Select at least one to continue`,
              bgColor: colors.black,
            },
          });
        }
        newPrivacySettings.delete(id);
      } else {
        newPrivacySettings.add(id);
      }
      setPrivacySettings(newPrivacySettings);
    },
    [privacySettings]
  );

  const onDismissPrivacySheet = () => {
    if (privacySettings.size === 0) {
      privacySheetRef.current?.present();
      Toast.show({
        bottomOffset: 64,
        position: 'bottom',
        type: 'infoToast',
        props: {
          text1: `Select at least one to continue`,
          bgColor: colors.black,
        },
      });
      return;
    }
    mutateAsync({
      payload: { defaultPublishSections: Array.from(privacySettings) },
    });
  };
  const navigateToGuidelines = useCallback(() => {
    navigation.navigate('UgcFTUE');
  }, [navigation]);

  useEffect(() => {
    if (ugcUser && ugcUser.defaultPublishSections) {
      ugcUser.defaultPublishSections.forEach((tag) => {
        setPrivacySettings((prev) => {
          const setCopy = new Set(prev);
          setCopy.add(tag);
          return setCopy;
        });
      });
    }
  }, [ugcUser]);

  return (
    <View style={styles.wrapper}>
      <View style={styles.titleWrapper}>
        <TopNavIconButton
          icon={
            <BackWithShaftIcon color={colors.steelBlue} size={dimensions[5]} />
          }
          onPress={navigateToPrevScreen}
        />
        <OutlinedText variant="h2-pro">Your Memes</OutlinedText>
      </View>
      <TopNavIconButton
        icon={
          <MenuHorizontalIcon color={colors.steelBlue} size={dimensions[5]} />
        }
        onPress={onPressMoreOptions}
      />
      <Modal transparent animationType="fade" visible={isModalVisible}>
        <MemeProfileOptionsModal
          presentEditHandleSheet={presentEditHandleSheet}
          presentPrivacySheet={presentPrivacySheet}
          onClose={closeModal}
        />
      </Modal>
      <BottomSheet ref={editHandleRef} onDismiss={onDismissBottomSheet}>
        <CreateHandleBottomSheet
          handle={ugcUser?.handleName ?? ''}
          onSuccess={onSuccess}
        />
      </BottomSheet>
      <BottomSheet
        ref={privacySheetRef}
        enablePanDownToClose={privacySettings.size > 0}
        pressBehaviour={privacySettings.size > 0 ? 'close' : 'none'}
        onDismiss={onDismissPrivacySheet}
      >
        <MemePrivacySheet
          navigateToGuidelines={navigateToGuidelines}
          privacySettings={privacySettings}
          scope="global"
          onChange={onChange}
        />
      </BottomSheet>
    </View>
  );
};

export default Header;
