import {
  BackWithShaftIcon,
  MenuHorizontalIcon,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import { forwardRef, useImperativeHandle, useState } from 'react';
import { Pressable, View, ViewStyle } from 'react-native';
import { CommunityHeaderRef, Props } from './types';

import ModalWrapper from '@components/oasis/ModalWrapper';
import FastImage from '@d11/react-native-fast-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import EditInfoModal from '../EditInfoModal';
import styles from './styles';

const Header = forwardRef<CommunityHeaderRef, Props>(
  (
    { navigateToPrevScreen, onPressMoreOptions, communityData, onPressHeader },
    ref
  ) => {
    const { top } = useSafeAreaInsets();

    const wrapperStyles: ViewStyle = {
      paddingTop: Math.max(dimensions[12], top),
    };

    // const modalViewRef = useRef<View>(null);
    const [isEditModalVisible, setIsEditModalVisible] = useState(false);
    const openModal = () => setIsEditModalVisible(true);
    const closeModal = () => setIsEditModalVisible(false);
    const onPressMenuInModal = () => {
      closeModal();
      setTimeout(() => {
        onPressMoreOptions();
      }, 10);
    };

    useImperativeHandle(
      ref,
      () => {
        return {
          openEditModal: openModal,
        };
      },
      []
    );

    return (
      <>
        <View style={styles.header}>
          <View style={[styles.smallHeader, wrapperStyles]}>
            <TopNavIconButton
              icon={<BackWithShaftIcon color={colors.common.white} />}
              onPress={navigateToPrevScreen}
            />
            <Pressable
              style={styles.smallTitleContainer}
              onPress={onPressHeader}
            >
              <FastImage
                source={{ uri: communityData?.mainImage ?? '' }}
                style={styles.logo}
              />
              <StyledText style={styles.title} variant="h4">
                {communityData?.title ?? ''}
              </StyledText>
            </Pressable>
            <Pressable style={styles.menu} onPress={onPressMoreOptions}>
              <MenuHorizontalIcon
                color={colors.common.white}
                size={dimensions[5]}
              />
            </Pressable>
          </View>
        </View>
        <ModalWrapper
          statusBarTranslucent
          transparent
          animationType="fade"
          visible={isEditModalVisible}
        >
          <EditInfoModal
            onClose={closeModal}
            onPressMenuInModal={onPressMenuInModal}
          />
        </ModalWrapper>
      </>
    );
  }
);

export default Header;
