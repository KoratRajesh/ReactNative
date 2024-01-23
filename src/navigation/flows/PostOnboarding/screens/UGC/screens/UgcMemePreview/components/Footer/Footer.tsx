import {
  DeleteIcon,
  DeleteMemeModal,
  Divider,
  ShareIcon,
  StyledText,
} from '@components';
import { colors, dimensions } from '@foundation';
import { Pressable, View } from 'react-native';
import styles from './styles';
import { Props } from './types';
import { useState } from 'react';
import { queryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { VideoPlayQueryData } from '@hooks/useVideoPlayQuery';

const Footer = ({ id }: Props) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const deleteMeme = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
    }, 3000);
    console.log('delete');
  };
  const onPressDelete = () => {
    queryClient.setQueryData(
      QueryKeyGenerator.MemeVideoPlay(),
      (prev: VideoPlayQueryData) => ({
        ...prev,
        isMuted: true,
      })
    );
    setIsModalOpen(true);
  };
  const closeModal = () => {
    setIsModalOpen(false);
  };
  return (
    <View style={styles.footerWrapper}>
      <Divider />
      <View style={styles.footerButtonWrapper}>
        <View style={styles.footerButton}>
          <ShareIcon color={colors.white} size={dimensions[6]} />
          <StyledText style={{ color: colors.white }}>Share</StyledText>
        </View>
        <View style={styles.footerDivider} />
        <Pressable style={styles.footerButton} onPress={onPressDelete}>
          <DeleteIcon
            color={colors.white}
            fillColor={colors.transparent}
            size={dimensions[6]}
          />
          <StyledText style={{ color: colors.white }}>Delete</StyledText>
        </Pressable>
      </View>
      <DeleteMemeModal
        deleteMeme={deleteMeme}
        ids={[id]}
        isLoading={isLoading}
        isVisible={isModalOpen}
        onClose={closeModal}
      />
    </View>
  );
};

export default Footer;
