import {
  BottomSheet,
  BottomSheetRef,
  CrossIcon,
  MenuHorizontalIcon,
  StyledText,
  TagMemeModal,
} from '@components';
import { colors, dimensions } from '@foundation';

import { useCallback, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';

import ModalWrapper from '@components/oasis/ModalWrapper';
import { useTogglePublishSectionMutation } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { arraysContainSameItems } from '@utils';
import Toast from 'react-native-toast-message';
import { useToggleUgcSections } from '../../../../utils';
import MemePrivacySheet from '../../../MemeTagging/components/MemePrivacySheet';
import MemePreviewModal from '../MemePreviewModal';
import ModerationModal from '../ModerationModal';
import styles from './styles';
import { Props } from './types';

const Header = ({
  text,
  navigateToPreviousScreen,
  showMenu,
  meme,
  onDeletePress,
  navigateToTagingScreen,
}: Props) => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isModerationModalVisible, setIsModerationModalVisible] =
    useState(false);
  const { handleToggle } = useToggleUgcSections({ memeId: meme.ugcMemeId });
  const { mutate } = useTogglePublishSectionMutation({
    onSuccess: () => {
      navigateToPreviousScreen();

      setTimeout(() => {
        const updatedState = new Set(privacySettings);
        const prevState = new Set(meme.publishSections);

        handleToggle(prevState, updatedState);
      }, 100);
      setPrivacySettings(new Set());
    },
  });

  const memeSheetRef = useRef<View>(null);

  const privacySheetRef = useRef<BottomSheetRef>(null);
  const [privacySettings, setPrivacySettings] = useState<Set<number>>(
    new Set(meme.publishSections)
  );
  const onPressMenu = () => {
    if (showMenu) {
      AnalyticsManager.logEvent({
        eventName: 'More options top button',
        eventType: EventEnum.UGCMemeExpanded,
        properties: {
          section: meme.parentSection,
          id: meme.ugcMemeId,
        },
      });
      setIsModalVisible(true);
    }
  };
  const onChange = useCallback(
    (id: number) => {
      const setCopy = new Set(privacySettings);

      if (setCopy.has(id)) {
        if (setCopy.size === 1) {
          Toast.show({
            bottomOffset: 64,
            position: 'bottom',
            type: 'infoToast',
            props: {
              text1: `Select at least one to continue`,
              bgColor: colors.common.black,
            },
          });
        }
        setCopy.delete(id);
      } else {
        setCopy.add(id);
      }
      if (id === 2 && !meme?.publishSections.includes(2) && !meme?.isTagged) {
        setCopy.delete(id);
        setIsMissingTagModalVisible(true);
      }
      setPrivacySettings(setCopy);
    },
    [meme?.isTagged, meme?.publishSections, privacySettings]
  );
  const onPressPrivacySettings = () => {
    setIsModalVisible(false);
    setTimeout(() => {
      privacySheetRef.current?.present();
    }, 10);
  };
  const onSheetDismiss = () => {
    if (privacySettings.size === 0) {
      onDeletePress('deselect_both');
      setPrivacySettings(new Set(meme.publishSections));
      privacySheetRef.current?.present();
      return;
    }

    if (
      arraysContainSameItems(meme.publishSections, Array.from(privacySettings))
    ) {
      return;
    }

    if (privacySettings.has(2) && !meme.publishSections.includes(2)) {
      setIsModerationModalVisible(true);
      return;
    }

    fireToggleMutation();
  };

  const fireToggleMutation = () => {
    mutate({
      memeId: meme.ugcMemeId,
      publish_sections: Array.from(privacySettings),
    });
  };

  const [isMissingTagModalVisible, setIsMissingTagModalVisible] =
    useState(false);

  const closeTagMemeModal = () => {
    setIsMissingTagModalVisible(false);
  };

  const closeTagNPrivacyMemeModal = () => {
    setIsMissingTagModalVisible(false);
    privacySheetRef.current?.dismiss();
  };

  const onContinueTagMemeModal = () => {
    closeTagNPrivacyMemeModal();
    setTimeout(() => {
      if (meme) {
        navigateToTagingScreen();
      }
    }, 100);
  };

  return (
    <View style={styles.header}>
      <Pressable
        style={styles.buttonWrapper}
        onPress={navigateToPreviousScreen}
      >
        <CrossIcon color={colors.common.white} size={dimensions[5]} />
      </Pressable>
      <StyledText style={styles.headerText} variant="h4">
        {text}
      </StyledText>
      <View style={{ opacity: showMenu ? 1 : 0 }}>
        <Pressable style={styles.buttonWrapper} onPress={onPressMenu}>
          <MenuHorizontalIcon
            color={colors.common.white}
            size={dimensions[5]}
          />
        </Pressable>
      </View>
      <ModalWrapper
        transparent
        animationType="fade"
        visible={isModerationModalVisible}
      >
        <ModerationModal
          onPressOkay={() => {
            fireToggleMutation();
            setIsModerationModalVisible(false);
          }}
        />
      </ModalWrapper>
      <ModalWrapper transparent animationType="fade" visible={isModalVisible}>
        <MemePreviewModal
          item={meme}
          navigateToPreviousScreen={navigateToPreviousScreen}
          onDeletePress={onDeletePress}
          onPressPrivacySettings={onPressPrivacySettings}
          onClose={() => {
            setIsModalVisible(false);
          }}
        />
      </ModalWrapper>

      <BottomSheet ref={privacySheetRef} onDismiss={onSheetDismiss}>
        <MemePrivacySheet
          ref={memeSheetRef}
          id={meme.ugcMemeId}
          privacySettings={privacySettings}
          scope="meme"
          onChange={onChange}
        />
      </BottomSheet>
      <TagMemeModal
        isVisible={isMissingTagModalVisible}
        onClose={closeTagMemeModal}
        onContinue={onContinueTagMemeModal}
      />
    </View>
  );
};

export default Header;
