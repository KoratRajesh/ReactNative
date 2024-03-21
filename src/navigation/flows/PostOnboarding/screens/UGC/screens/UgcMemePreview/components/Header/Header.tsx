import {
  BottomSheet,
  BottomSheetRef,
  CrossIcon,
  MenuHorizontalIcon,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';

import { useCallback, useRef, useState } from 'react';
import { Modal, View } from 'react-native';

import { Props } from './types';
import MemePreviewModal from '../MemePreviewModal';
import styles from './styles';
import MemePrivacySheet from '../../../MemeTagging/components/MemePrivacySheet';
import { useToggleUgcSections } from '../../../../utils';
import { useTogglePublishSectionMutation } from '@hooks';
import Toast from 'react-native-toast-message';
import { AnalyticsManager, EventEnum } from '@managers';
import ModerationModal from '../ModerationModal';
import { arraysContainSameItems } from '@utils';
import { useNavigation } from '@react-navigation/native';
import { NavigationProp } from '../../types';
import { TagPromptModal } from '../../../../components';

const Header = ({
  text,
  navigateToPreviousScreen,
  showMenu,
  meme,
  onDeletePress,
}: Props) => {
  const navigation = useNavigation<NavigationProp>();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isTaggingModalVisible, setIsTaggingModalVisible] = useState(false);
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
      if (!privacySettings.has(2) && !meme.isTagged) {
        setIsTaggingModalVisible(true);
      }

      if (setCopy.has(id)) {
        if (setCopy.size === 1) {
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
        setCopy.delete(id);
      } else {
        setCopy.add(id);
      }

      setPrivacySettings(setCopy);
    },
    [meme.isTagged, privacySettings]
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
      if (meme.isTagged) {
        setIsModerationModalVisible(true);
        return;
      } else {
        return;
      }
    }

    fireToggleMutation();
  };

  const navigateToGuidelines = useCallback(() => {
    navigation.navigate('UgcFTUE');
  }, [navigation]);

  const fireToggleMutation = () => {
    mutate({
      memeId: meme.ugcMemeId,
      publish_sections: Array.from(privacySettings),
    });
  };

  const onRetaggingContinue = useCallback(() => {
    setIsTaggingModalVisible(false);
    privacySheetRef.current?.dismiss();
    setTimeout(() => {
      navigation.replace('ReTagging', {
        images: [
          {
            mime: meme.mediaType === 'image' ? 'image/png' : 'video/mp4',
            path: meme.url,
          },
        ],
        prevState: new Set(meme.publishSections),
        updatedState: privacySettings,
        memeId: meme.ugcMemeId,
      });
    }, 200);
  }, [
    meme.mediaType,
    meme.publishSections,
    meme.ugcMemeId,
    meme.url,
    navigation,
    privacySettings,
  ]);
  const onCloseTagPromptModal = useCallback(() => {
    setIsTaggingModalVisible(false);
    setPrivacySettings((prev) => {
      const copy = new Set(prev);
      copy.delete(2);
      return copy;
    });
  }, []);

  return (
    <View style={styles.header}>
      <TopNavIconButton
        icon={<CrossIcon color={colors.steelBlue} size={dimensions[4]} />}
        onPress={navigateToPreviousScreen}
      />
      <StyledText style={styles.headerText} variant="h3">
        {text}
      </StyledText>
      <View style={{ opacity: showMenu ? 1 : 0 }}>
        <TopNavIconButton
          icon={
            <MenuHorizontalIcon color={colors.steelBlue} size={dimensions[4]} />
          }
          onPress={onPressMenu}
        />
      </View>
      <Modal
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
      </Modal>
      <Modal transparent animationType="fade" visible={isModalVisible}>
        <MemePreviewModal
          item={meme}
          navigateToPreviousScreen={navigateToPreviousScreen}
          onDeletePress={onDeletePress}
          onPressPrivacySettings={onPressPrivacySettings}
          onClose={() => {
            setIsModalVisible(false);
          }}
        />
      </Modal>

      <BottomSheet ref={privacySheetRef} onDismiss={onSheetDismiss}>
        <MemePrivacySheet
          ref={memeSheetRef}
          id={meme.ugcMemeId}
          navigateToGuidelines={navigateToGuidelines}
          privacySettings={privacySettings}
          scope="meme"
          onChange={onChange}
        />
      </BottomSheet>
      <Modal transparent animationType="fade" visible={isTaggingModalVisible}>
        <TagPromptModal
          onClose={onCloseTagPromptModal}
          onSubmit={onRetaggingContinue}
        />
      </Modal>
    </View>
  );
};

export default Header;
