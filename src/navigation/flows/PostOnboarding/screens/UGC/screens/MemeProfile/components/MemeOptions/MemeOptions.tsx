import { useCallback, useState } from 'react';
import { Modal, Pressable, View } from 'react-native';

import {
  Divider,
  Show,
  StyledText,
  DeleteMemeModal,
  LoadingModal,
  SelectIcon,
  SettingsIcon,
  DeleteIcon,
  PinIcon,
  UnpinIcon,
} from '@components';

import styles from './styles';
import { useNavigation } from '@react-navigation/native';
import { MemeProfileNavigationProp } from '../../types';
import { Props } from './types';
import { useDeleteMemeMutation } from '@hooks';
import { colors, dimensions } from '@foundation';
import { PinSection } from './components';

const MemeOptions = ({ onClose, item, onPressPrivacySettings }: Props) => {
  const isPinned = item.isPinned;
  const navigation = useNavigation<MemeProfileNavigationProp>();
  // for the meme delete modal
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const navigateToUgcActions = useCallback(() => {
    onClose();
    setTimeout(() => {
      navigation.navigate('UgcActions', {
        ugcMemeId: item.ugcMemeId,
      });
    }, 200);
  }, [item.ugcMemeId, navigation, onClose]);

  const openDeleteModal = () => {
    setIsDeleteModalVisible(true);
  };

  const { mutate } = useDeleteMemeMutation({
    publishSection: item.parentSection === 'memeverse' ? 2 : 1,
    onMutate: () => setIsLoading(true),
    onError: () => setIsLoading(false),
    onSuccess: () => {
      setIsLoading(false);
      setTimeout(() => {
        onClose();
      }, 10);
    },
  });
  const deleteMeme = () => {
    mutate({ ugc_meme_ids: [item.ugcMemeId] });
  };
  const pinIcon = isPinned ? (
    <PinIcon color={colors.black} size={dimensions[4]} />
  ) : (
    <UnpinIcon color={colors.black} size={dimensions[4]} />
  );

  const pinLabel = isPinned ? 'Unpin' : 'Pin';
  const determineTextKey = (): string => {
    const lookupTable = {
      '1': 'profile',
      '2': 'memeverse',
      '1,2': 'profile_memeverse',
    };

    const key = item.publishSections.sort().join(',');

    return lookupTable[key] || '';
  };

  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.optionWrapper} onPress={navigateToUgcActions}>
        <StyledText variant="b2-m">Select</StyledText>
        <SelectIcon color={colors.black} size={dimensions[4]} />
      </Pressable>
      <Divider />
      <Show when={item.parentSection === 'profile'}>
        <>
          <PinSection
            isPinned={isPinned}
            setIsLoading={setIsLoading}
            ugcMemeId={item.ugcMemeId}
            onClose={onClose}
          >
            <View style={styles.pinWrapper}>
              <StyledText variant="b2-m">{pinLabel}</StyledText>
              {pinIcon}
            </View>
          </PinSection>
          <Divider />
        </>
      </Show>
      <Pressable style={styles.optionWrapper} onPress={onPressPrivacySettings}>
        <StyledText variant="b2-m">Privacy settings</StyledText>
        <SettingsIcon color={colors.black} size={dimensions[4]} />
      </Pressable>
      <Divider />
      <Pressable style={styles.optionWrapper} onPress={openDeleteModal}>
        <StyledText variant="b2-m">Delete</StyledText>
        <DeleteIcon color={colors.red} size={dimensions[5]} strokeWidth={2} />
      </Pressable>

      <DeleteMemeModal
        deleteMeme={deleteMeme}
        ids={[item.ugcMemeId]}
        isLoading={isLoading}
        isVisible={isDeleteModalVisible ? !isLoading : false}
        textKey={determineTextKey()}
        onClose={onClose}
      />
      <Modal transparent animationType="fade" visible={isLoading}>
        <LoadingModal />
      </Modal>
    </View>
  );
};

export default MemeOptions;
