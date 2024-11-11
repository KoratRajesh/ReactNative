import {
  BackWithShaftIcon,
  MenuHorizontalIcon,
  OutlinedText,
} from '@components';
import { CommunityHeaderRef, Props } from './types';
import { Modal, Pressable, View, ViewStyle } from 'react-native';
import { colors, dimensions } from '@foundation';
import { forwardRef, useImperativeHandle, useState } from 'react';

import EditInfoModal from '../EditInfoModal';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import FastImage from 'react-native-fast-image';

const Header = forwardRef<CommunityHeaderRef, Props>(
  ({ navigateToPrevScreen, onPressMoreOptions, communityData }, ref) => {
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
            {/* <TopNavIconButton
              icon={
                <BackWithShaftIcon
                  color={colors.primary.yaleBlue}
                  size={dimensions[6]}
                />
              }
              onPress={navigateToPrevScreen}
            /> */}
            <Pressable style={styles.backButton} onPress={navigateToPrevScreen}>
              <BackWithShaftIcon
                color={colors.common.white}
                size={dimensions[4]}
              />
            </Pressable>
            <View style={styles.smallTitleContainer}>
              <FastImage
                source={{ uri: communityData?.mainImage ?? '' }}
                style={styles.logo}
              />
              <OutlinedText style={styles.title} variant="h4">
                {communityData?.title ?? ''}
              </OutlinedText>
            </View>
            <Pressable style={styles.menu} onPress={onPressMoreOptions}>
              <MenuHorizontalIcon
                color={colors.common.white}
                size={dimensions[5]}
              />
            </Pressable>
          </View>
        </View>
        <Modal
          statusBarTranslucent
          transparent
          animationType="fade"
          visible={isEditModalVisible}
        >
          <EditInfoModal
            onClose={closeModal}
            onPressMenuInModal={onPressMenuInModal}
          />
        </Modal>
      </>
    );
  }
);

export default Header;
