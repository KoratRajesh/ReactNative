import { Modal, View } from 'react-native';
import {
  BottomSheet,
  BottomSheetRef,
  CrossIcon,
  MenuHorizontalIcon,
  OutlinedText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';

import styles from './styles';
import type { Props } from './types';
import { useCallback, useEffect, useRef, useState } from 'react';
import MemeProfileOptionsModal from '../MemeProfileOptionsModal';
import { CreateHandleBottomSheet } from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileOverview/components';
import { useFetchUgcProfile, useUgcProfileMutation } from '@hooks';
import MemePrivacySheet from '../../../MemeTagging/components/MemePrivacySheet';

const Header = ({ navigateToPrevScreen }: Props) => {
  const { data: ugcUser } = useFetchUgcProfile({
    select: (data) => data.ugcUser,
  });

  const { mutateAsync } = useUgcProfileMutation({});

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
  };

  const presentPrivacySheet = () => {
    closeModal();
    privacySheetRef.current?.present();
  };

  const closeModal = () => setIsModalVisible(false);
  const openModal = () => setIsModalVisible(true);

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
      console.log({ id });
      const newPrivacySettings = new Set(privacySettings);
      if (newPrivacySettings.has(id)) {
        newPrivacySettings.delete(id);
      } else {
        newPrivacySettings.add(id);
      }
      mutateAsync({
        payload: { publishSourcesPref: Array.from(newPrivacySettings) },
      });
      setPrivacySettings(newPrivacySettings);
    },
    [mutateAsync, privacySettings]
  );

  useEffect(() => {
    if (ugcUser) {
      ugcUser.publishSourcesCard.publishSourcesPref.forEach((tag) => {
        if (tag.isSelected) {
          setPrivacySettings((prev) => {
            const setCopy = new Set(prev);
            setCopy.add(tag.id);
            return setCopy;
          });
        }
      });
    }
  }, [ugcUser]);

  return (
    <View style={styles.wrapper}>
      <View style={styles.titleWrapper}>
        <TopNavIconButton
          icon={<CrossIcon color={colors.steelBlue} size={dimensions[5]} />}
          onPress={navigateToPrevScreen}
        />
        <OutlinedText variant="h2-pro">Your Memes</OutlinedText>
      </View>
      <TopNavIconButton
        icon={
          <MenuHorizontalIcon color={colors.steelBlue} size={dimensions[5]} />
        }
        onPress={openModal}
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
      >
        <MemePrivacySheet
          privacySettings={privacySettings}
          scope="global"
          onChange={onChange}
        />
      </BottomSheet>
    </View>
  );
};

export default Header;
