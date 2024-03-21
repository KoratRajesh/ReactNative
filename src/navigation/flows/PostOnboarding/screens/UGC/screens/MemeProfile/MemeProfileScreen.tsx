import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Modal, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import {
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  DeleteMemeModal,
  FloatingButton,
  PlusIcon,
  ScreenFrame,
  Show,
} from '@components';
import { colors, dimensions } from '@foundation';
import {
  useDeleteMemeMutation,
  useFetchUgcProfile,
  useTogglePublishSectionMutation,
  useUploadMemesFromGallery,
  useFetchMemesQuery,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { EngagementCard } from '@navigation/flows/PostOnboarding/components';
import { NewUgcMeme } from '@types';
import { CreateHandleBottomSheet } from '../../../UserProfile/screens/UserProfileOverview/components';
import { CreatorInfo, TagPromptModal } from '../../components';
import {
  DuplicateMemeSheet,
  Header,
  MemeOptionsModal,
  MemeOptionsSheet,
  NewMemeItem,
  UgcGrid,
} from './components';
import { styles } from './styles';
import type { ITab, ModalProperties, Props } from './types';
import MemePrivacySheet from '../MemeTagging/components/MemePrivacySheet';
import Toast from 'react-native-toast-message';
import { ModerationModal } from '../UgcMemePreview/components';
import { arraysContainSameItems } from '@utils';
import { useToggleUgcSections } from '../../utils';

export const UGC_TABS: ITab[] = ['My profile', 'Memeverse'];

const MemeProfileScreen = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };

  const duplicateSheetRef = useRef<BottomSheetRef>(null);
  const privacySheetRef = useRef<BottomSheetRef>(null);
  const editHandleRef = useRef<BottomSheetRef>(null);
  const optionsSheetRef = useRef<BottomSheetRef>(null);

  const [modalProperties, setModalProperties] = useState<ModalProperties>();
  const [isTaggingModalVisible, setIsTaggingModalVisible] = useState(false);

  const [tabIndex, setTabIndex] = useState(route.params.initialTab ?? 0);
  const [currentMeme, setCurrentMeme] = useState<NewUgcMeme>();
  const [privacySettings, setPrivacySettings] = useState<Set<number>>(
    new Set()
  );
  const { data: memes } = useFetchMemesQuery({ publishSection: tabIndex + 1 });
  const [isLoading, setIsLoading] = useState(false);
  const [isModerationModalVisible, setIsModerationModalVisible] =
    useState(false);
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);

  const { handleToggle } = useToggleUgcSections({
    memeId: currentMeme?.ugcMemeId ?? 0,
  });
  const { mutate } = useTogglePublishSectionMutation({
    onSuccess: () => {
      setTimeout(() => {
        const updatedState = new Set(privacySettings);
        const prevState = new Set(currentMeme?.publishSections ?? []);

        handleToggle(prevState, updatedState);
      }, 100);
    },
  });
  const { mutate: deleteMutate } = useDeleteMemeMutation({
    publishSection: currentMeme?.parentSection === 'profile' ? 1 : 2,
    onMutate: () => setIsLoading(true),
    onSuccess: () => {
      setIsLoading(false);
      setIsDeleteModalVisible(false);
      setTimeout(() => {
        privacySheetRef.current?.dismiss();
      }, 10);
    },
  });

  const closeDeleteModal = () => setIsDeleteModalVisible(false);
  const deleteMeme = () => {
    deleteMutate({ ugc_meme_ids: currentMeme ? [currentMeme.ugcMemeId] : [] });
  };

  const { getMemeFromGallery } = useUploadMemesFromGallery();

  const { data } = useFetchUgcProfile({});

  const navigateToPrevScreen = useCallback(() => {
    if (navigation.canGoBack() && route.params.canGoBack) {
      navigation.goBack();
    } else {
      navigation.navigate('Home', { screen: 'MemeSwipe' });
    }
    AnalyticsManager.logEvent({
      eventType: EventEnum.UGCMyMemeScreen,
      eventName: 'Back Button',
      properties: {
        section: tabIndex === 0 ? 'Profile' : 'Memeverse',
      },
    });
  }, [navigation, route.params.canGoBack, tabIndex]);

  const showFloatingButton = useMemo(() => {
    if (!memes) return false;
    const hasItems = memes.pages.some((page) => page.items.length > 0);
    return hasItems;
  }, [memes]);

  const onAddMemes = useCallback(async () => {
    const isUploadingFirstTime = data?.ugcUser.state === 'NO_UGC_MEME_UPLOADED';
    const maxFiles = isUploadingFirstTime ? 1 : 4;
    const images = await getMemeFromGallery({
      maxFiles,
      canUploadVideo: data?.ugcUser.permissions.uploads.video,
    });

    if (!images) return;
    setTimeout(() => {
      navigation.navigate('MemeTagging', {
        images: images.slice(0, maxFiles),
        initialTabCallback: (index) => setTabIndex(index),
      });
    }, 0);
    AnalyticsManager.logEvent({
      eventType: EventEnum.UGCMyMemeScreen,
      eventName: 'Upload a meme',
    });
  }, [
    data?.ugcUser.permissions.uploads.video,
    data?.ugcUser.state,
    getMemeFromGallery,
    navigation,
  ]);

  const onPressDuplicate = useCallback(() => {
    duplicateSheetRef.current?.dismiss();
    AnalyticsManager.logEvent({
      eventType: EventEnum.UGCDuplicateMeme,
      eventName: 'Appeared',
      properties: { ugcMemeId: currentMeme?.ugcMemeId },
    });
  }, [currentMeme?.ugcMemeId]);

  const navigateToMemePreview = useCallback(
    (index: number) => {
      navigation.navigate('UgcMemePreview', {
        index,
        publishSection: tabIndex + 1,
      });
    },
    [navigation, tabIndex]
  );

  const onPressMeme = useCallback(
    (item: NewUgcMeme, index: number) => {
      if (item.state === 'DUPLICATE' || item.state === 'REJECTED') {
        setCurrentMeme(item);
        setPrivacySettings(new Set(item.publishSections));
        duplicateSheetRef.current?.present();
      } else {
        navigateToMemePreview(index);
        AnalyticsManager.logEvent({
          eventType: EventEnum.UGCMyMemeScreen,
          eventName: 'Expand a meme',
          properties: {
            ugcMemeId: item.ugcMemeId,
            section: item.parentSection,
          },
        });
      }
    },
    [navigateToMemePreview]
  );
  const onLongPressMeme = useCallback((item: NewUgcMeme) => {
    setPrivacySettings(new Set(item.publishSections));
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (item.state === 'DUPLICATE' || item.state === 'REJECTED') {
      duplicateSheetRef.current?.present();
    } else {
      optionsSheetRef.current?.present();
    }
    setCurrentMeme(item);
  }, []);

  const onSheetDismiss = () => {
    setTimeout(() => {
      optionsSheetRef.current?.dismiss();
    }, 300);
    setIsLoading(false);
    if (privacySettings.size === 0) {
      setIsDeleteModalVisible(true);
      setPrivacySettings(new Set(currentMeme?.publishSections));
      privacySheetRef.current?.present();
      return;
    }

    if (
      arraysContainSameItems(
        currentMeme?.publishSections ?? [],
        Array.from(privacySettings)
      )
    ) {
      return;
    }

    if (privacySettings.has(2) && !currentMeme?.publishSections.includes(2)) {
      if (currentMeme?.isTagged) {
        setIsModerationModalVisible(true);
      } else {
        return;
      }
    }

    fireToggleMutation();
  };

  const fireToggleMutation = () => {
    if (currentMeme) {
      mutate({
        memeId: currentMeme.ugcMemeId,
        publish_sections: Array.from(privacySettings),
      });
    }
  };

  const fireAutomaticToggleMutation = (
    publish_sections: number[],
    flow: string
  ) => {
    if (flow === 'delete') {
      startLoaderAndCloseDeleteSheet();
      setPrivacySettings(new Set(publish_sections));
    }
    if (currentMeme) {
      mutate({
        memeId: currentMeme.ugcMemeId,
        publish_sections,
      });
    }
  };

  const onChangePrivacySettings = useCallback(
    (id: number) => {
      const setCopy = new Set(privacySettings);
      if (!privacySettings.has(2) && !currentMeme?.isTagged) {
        setIsTaggingModalVisible(true);
      }
      if (setCopy.has(id)) {
        if (setCopy.size === 1) {
          Toast.show({
            bottomOffset: 64,
            position: 'bottom',
            type: 'infoToast',
            visibilityTime: 2000,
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
    [currentMeme?.isTagged, privacySettings]
  );

  const header = (
    <View style={styles.card}>
      <EngagementCard
        badgeUrl={data?.ugcUser.badgeUrl ?? ''}
        parent="user profile"
        rightSwipes={data?.ugcUser.engagementMetrics.rightSwipes ?? ''}
        totalMemes={data?.ugcUser.liveMemes ?? 0}
        type={data?.ugcUser.type ?? 'UGC_NORMAL_CREATOR'}
      />
      <CreatorInfo
        handleName={data?.ugcUser.handleName ?? ''}
        type={data?.ugcUser.type ?? 'UGC_NORMAL_CREATOR'}
        usersReached={data?.ugcUser.engagementMetrics.usersReached ?? ''}
        onPressHandle={() => {
          AnalyticsManager.logEvent({
            eventType: EventEnum.UGCMyMemeScreen,
            eventName: 'Edit Handle',
          });
          editHandleRef.current?.present();
        }}
      />
    </View>
  );
  const closeMemeOptionsModal = () => {
    setModalProperties((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        visible: false,
      };
    });
  };
  const onPressPrivacySettings = () => {
    privacySheetRef.current?.present();
  };
  const navigateToGuidelines = useCallback(() => {
    navigation.navigate('UgcFTUE');
  }, [navigation]);
  const renderItem = useCallback(
    ({ item, index }: { item: NewUgcMeme; index: number }) => {
      return (
        <NewMemeItem
          index={index}
          isFirstUpload={route.params.firstUpload ?? false}
          item={item}
          setModalProperties={setModalProperties}
          onLongPress={onLongPressMeme}
          onPress={onPressMeme}
        />
      );
    },
    [onLongPressMeme, onPressMeme, route.params.firstUpload]
  );
  const onCloseTagPromptModal = useCallback(() => {
    setIsTaggingModalVisible(false);
    setPrivacySettings((prev) => {
      const copy = new Set(prev);
      copy.delete(2);
      return copy;
    });
  }, []);

  const startLoaderAndCloseDeleteSheet = useCallback(() => {
    duplicateSheetRef.current?.dismiss();
  }, []);

  const onRetaggingContinue = useCallback(() => {
    setIsTaggingModalVisible(false);
    privacySheetRef.current?.dismiss();
    setTimeout(() => {
      navigation.navigate('ReTagging', {
        images: [
          {
            mime:
              currentMeme?.mediaType === 'image' ? 'image/png' : 'video/mp4',
            path: currentMeme?.url ?? '',
          },
        ],
        prevState: new Set(currentMeme?.publishSections ?? []),
        updatedState: privacySettings,
        memeId: currentMeme?.ugcMemeId ?? 0,
      });
    }, 200);
  }, [
    currentMeme?.mediaType,
    currentMeme?.publishSections,
    currentMeme?.ugcMemeId,
    currentMeme?.url,
    navigation,
    privacySettings,
  ]);

  useEffect(() => {
    let timeout: NodeJS.Timeout;
    if (route.params.initialTab) {
      setTimeout(() => {
        setTabIndex(route.params.initialTab as number);
      }, 1200);
    }
    return () => {
      clearTimeout(timeout);
    };
  }, [route.params.initialTab]);

  return (
    <BottomSheetProvider>
      <ScreenFrame screenName="Meme Profile Screen">
        <Show when={!!data}>
          <View style={styles.wrapper}>
            <View style={[styles.header, wrapperStyles]}>
              <Header
                navigateToPrevScreen={navigateToPrevScreen}
                tabIndex={tabIndex}
              />
            </View>
            <UgcGrid
              header={header}
              renderItem={renderItem}
              setTabIndex={setTabIndex}
              tabIndex={tabIndex}
            />
            <Show when={showFloatingButton}>
              <Animated.View style={styles.floatingButton}>
                <FloatingButton
                  colorScheme="blue"
                  colorVariant="gradient"
                  icon={<PlusIcon color={colors.white} size={dimensions[8]} />}
                  onPress={onAddMemes}
                />
              </Animated.View>
            </Show>
          </View>
        </Show>
      </ScreenFrame>

      <DeleteMemeModal
        deleteMeme={deleteMeme}
        ids={currentMeme ? [currentMeme.ugcMemeId] : []}
        isLoading={isLoading}
        isVisible={isDeleteModalVisible ? !isLoading : false}
        textKey={'deselect_both'}
        onClose={closeDeleteModal}
      />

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
      <BottomSheet ref={duplicateSheetRef}>
        <Show when={!!currentMeme}>
          <DuplicateMemeSheet
            meme={currentMeme!}
            fireAutomaticToggleMutation={(sections) =>
              fireAutomaticToggleMutation(sections, 'delete')
            }
            onPress={onPressDuplicate}
            onPressPrivacySettings={() => {
              duplicateSheetRef.current?.dismiss();
              setTimeout(() => {
                onPressPrivacySettings();
              }, 500);
            }}
          />
        </Show>
      </BottomSheet>
      <BottomSheet ref={editHandleRef}>
        <CreateHandleBottomSheet
          handle={data?.ugcUser.handleName}
          onSuccess={() => editHandleRef.current?.dismiss()}
        />
      </BottomSheet>
      <Modal transparent visible={modalProperties?.visible ?? false}>
        <MemeOptionsModal
          modalProperties={modalProperties!}
          openOptionsSheet={(item) => {
            closeMemeOptionsModal();
            setTimeout(() => {
              onLongPressMeme(item);
            }, 100);
          }}
          onClose={closeMemeOptionsModal}
        />
      </Modal>

      <Modal transparent animationType="fade" visible={isTaggingModalVisible}>
        <TagPromptModal
          onClose={onCloseTagPromptModal}
          onSubmit={onRetaggingContinue}
        />
      </Modal>
      <BottomSheet ref={privacySheetRef} onDismiss={onSheetDismiss}>
        <MemePrivacySheet
          id={currentMeme?.ugcMemeId ?? 0}
          navigateToGuidelines={navigateToGuidelines}
          privacySettings={privacySettings}
          scope="meme"
          onChange={onChangePrivacySettings}
        />
      </BottomSheet>
      <BottomSheet ref={optionsSheetRef}>
        <MemeOptionsSheet
          meme={currentMeme}
          onClose={() => optionsSheetRef.current?.dismiss()}
          onPressPrivacySettings={onPressPrivacySettings}
        />
      </BottomSheet>
    </BottomSheetProvider>
  );
};

export default MemeProfileScreen;
