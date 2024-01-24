import {
  CrossIcon,
  DeleteIcon,
  DeleteMemeModal,
  PinIcon,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import { View } from 'react-native';
import styles from './styles';
import { Props } from './types';
import Constants from 'expo-constants';
import { useState } from 'react';
import { useDeleteMemeMutation } from '@hooks';

const MAX_SELECTABLE_UGC_MEMES =
  Constants.expoConfig?.extra?.maxSelectableUgcMemes || 6;

const Header = ({ navigateToPrevScreen, selectedMemes }: Props) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { mutate } = useDeleteMemeMutation({
    onMutate: () => setIsLoading(true),
    onSuccess: () => {
      setIsLoading(false);
      closeModal();
      setTimeout(() => {
        navigateToPrevScreen();
      }, 10);
    },
  });
  const closeModal = () => {
    setIsModalOpen(false);
  };
  const openModal = () => {
    setIsModalOpen(true);
  };
  const isDeleteDisabled =
    selectedMemes.size === 0 || selectedMemes.size >= MAX_SELECTABLE_UGC_MEMES;
  const deleteIconColor = isDeleteDisabled
    ? colors.dividerColor
    : colors.cinnabarRed;
  const deleteMeme = () => {
    mutate({ ugc_meme_ids: Array.from(selectedMemes) });
  };
  return (
    <View style={styles.wrapper}>
      <View style={styles.titleWrapper}>
        <TopNavIconButton
          icon={<CrossIcon color={colors.steelBlue} size={dimensions[5]} />}
          onPress={navigateToPrevScreen}
        />
        <StyledText variant="b-ultra">
          Selected {selectedMemes.size} of n
        </StyledText>
      </View>
      <View style={styles.iconWrapper}>
        <TopNavIconButton
          icon={<DeleteIcon color={deleteIconColor} size={dimensions[5]} />}
          isDisabled={isDeleteDisabled}
          onPress={openModal}
        />
        <TopNavIconButton
          icon={<PinIcon color={colors.steelBlue} size={dimensions[5]} />}
          onPress={() => console.log('open modal')}
        />
      </View>
      <DeleteMemeModal
        deleteMeme={deleteMeme}
        ids={Array.from(selectedMemes)}
        isLoading={isLoading}
        isVisible={isModalOpen}
        onClose={closeModal}
      />
    </View>
  );
};

export default Header;
