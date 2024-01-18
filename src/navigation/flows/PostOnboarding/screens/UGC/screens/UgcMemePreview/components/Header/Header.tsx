import {
  CrossIcon,
  MenuHorizontalIcon,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';

import { useState } from 'react';
import { Modal, View } from 'react-native';

import { Props } from './types';
import MemePreviewModal from '../MemePreviewModal';
import styles from './styles';

const Header = ({ index, navigateToPreviousScreen }: Props) => {
  const [isModalVisible, setIsModalVisible] = useState(false);

  return (
    <View style={styles.header}>
      <TopNavIconButton
        icon={<CrossIcon color={colors.steelBlue} size={dimensions[4]} />}
        onPress={navigateToPreviousScreen}
      />
      <StyledText style={styles.headerText} variant="h3">
        {index} of n Memes
      </StyledText>
      <TopNavIconButton
        icon={
          <MenuHorizontalIcon color={colors.steelBlue} size={dimensions[4]} />
        }
        onPress={() => setIsModalVisible(true)}
      />
      <Modal transparent animationType="fade" visible={isModalVisible}>
        <MemePreviewModal onClose={() => setIsModalVisible(false)} />
      </Modal>
    </View>
  );
};

export default Header;
