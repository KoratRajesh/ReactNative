import * as Haptics from 'expo-haptics';

import { AnalyticsManager, EventEnum } from '@managers';
import {
  ArrowIcon,
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  DeleteMemeModal,
  FloatingButton,
  InfoIcon,
  PlusIcon,
  ScreenFrame,
  Show,
  StyledText,
  TagMemeModal,
} from '@components';
import {
  DuplicateMemeSheet,
  Header,
  MemeOptionsModal,
  NewMemeItem,
  UgcGrid,
} from './components';
import type { ITab, ModalProperties, Props } from './types';
import { Modal, Pressable, View } from 'react-native';
import { colors, dimensions, gradients } from '@foundation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  useDeleteMemeMutation,
  useFetchFcLeaderboardData,
  useFetchMemesQuery,
  useFetchUgcProfile,
  useTogglePublishSectionMutation,
  useUploadMemesFromGallery,
} from '@hooks';

import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { CreateHandleBottomSheet } from '../../../UserProfile/screens/UserProfileOverview/components';
import { EngagementCard } from '@navigation/flows/PostOnboarding/components';
import MemePrivacySheet from '../MemeTagging/components/MemePrivacySheet';
import { ModerationModal } from '../UgcMemePreview/components';
import { NewUgcMeme } from '@types';
import Toast from 'react-native-toast-message';
import { arraysContainSameItems } from '@utils';
import { styles } from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useToggleUgcSections } from '../../utils';
import { SizeLimitBottomSheet } from '../MemeTagging/components';
import FastImage from 'react-native-fast-image';
import { CreatorInfo, UgcDataInfoSheet } from '../../components';
import { LinearGradient } from 'expo-linear-gradient';

export const UGC_TABS: ITab[] = ['My profile', 'Memeverse'];

const MemeProfileScreen = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const infoSheetRef = useRef<BottomSheetRef>(null);
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };
  const ugcGridRef = useRef<{ refetch: () => void }>(null);

  const duplicateSheetRef = useRef<BottomSheetRef>(null);
  const privacySheetRef = useRef<BottomSheetRef>(null);
  const sizeLimitSheetRef = useRef<BottomSheetRef>(null);
  const editHandleRef = useRef<BottomSheetRef>(null);

  const [modalProperties, setModalProperties] = useState<ModalProperties>();

  const [tabIndex, setTabIndex] = useState(route.params.initialTab ?? 0);
  const [openAddMeme, setOpenAddMeme] = useState(
    route.params.openAddMeme ?? false
  );
  const [currentMeme, setCurrentMeme] = useState<NewUgcMeme>();
  const [privacySettings, setPrivacySettings] = useState<Set<number>>(
    new Set()
  );
  const [isLoading, setIsLoading] = useState(false);
  const [isModerationModalVisible, setIsModerationModalVisible] =
    useState(false);
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
  const [isMissingTagModalVisible, setIsMissingTagModalVisible] =
    useState(false);

  const { handleToggle } = useToggleUgcSections({
    memeId: currentMeme?.ugcMemeId ?? 0,
  });
  const isLongPress = useRef(false);
  const { data: leaderboardData } = useFetchFcLeaderboardData({
    select: (data) => data.data,
  });
  const rank = leaderboardData?.ugcStats.rank;
  const leaderboardIcon =
    rank != null && rank < 4
      ? leaderboardData?.top3Cards?.[rank - 1]?.numberUrl
      : leaderboardData?.ugcStats.leaderboardIcon;

  const { mutate } = useTogglePublishSectionMutation({
    onSuccess: () => {
      setTimeout(() => {
        reloadData();
      }, 500);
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

  const onContinueTagMemeModal = () => {
    closeTagNPrivacyMemeModal();
    if (currentMeme) {
      navigation.navigate('MemeTagging', {
        images: [],
        meme: currentMeme,
        initialTabCallback: (index) => {
          setTabIndex(index);
          ugcGridRef.current?.refetch();
        },
      });
    }
  };

  const closeTagMemeModal = () => {
    setIsMissingTagModalVisible(false);
  };

  const closeTagNPrivacyMemeModal = () => {
    setIsMissingTagModalVisible(false);
    privacySheetRef.current?.dismiss();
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

  const overLimitVideoSelect = useRef(false);
  const onLargeVideoSelected = () => {
    overLimitVideoSelect.current = true;
  };
  const onAddMemes = useCallback(async () => {
    const isUploadingFirstTime = data?.ugcUser.state === 'NO_UGC_MEME_UPLOADED';
    const maxFiles = isUploadingFirstTime ? 1 : 1;
    const images = await getMemeFromGallery({
      multiSelection: false,
      maxFiles,
      canUploadVideo: data?.ugcUser.permissions.uploads.video,
      onLargeVideoSelected: onLargeVideoSelected,
    });
    if (overLimitVideoSelect.current) {
      sizeLimitSheetRef.current?.present();
      setTimeout(() => {
        overLimitVideoSelect.current = false;
      }, 500);
      return;
    }
    if (!images) return;
    setTimeout(() => {
      navigation.navigate('MemeTagging', {
        images: images.slice(0, maxFiles),
        initialTabCallback: (index) => {
          setTabIndex(index);
          ugcGridRef.current?.refetch();
        },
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
      console.log(isLongPress.current);
      if (isLongPress.current) return;
      if (item.state === 'DUPLICATE' || item.state === 'REJECTED') {
        setCurrentMeme(item);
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
    isLongPress.current = true;
    setPrivacySettings(new Set(item.publishSections));
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCurrentMeme(item);
  }, []);

  const onSheetDismiss = () => {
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
      setIsModerationModalVisible(true);
      return;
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

  const onChangePrivacySettings = useCallback(
    (id: number) => {
      const setCopy = new Set(privacySettings);
      if (setCopy.has(id)) {
        if (setCopy.size === 1) {
          Toast.show({
            bottomOffset: 64,
            position: 'bottom',
            type: 'infoToast',
            visibilityTime: 2000,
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
      if (
        id === 2 &&
        !currentMeme?.publishSections.includes(2) &&
        !currentMeme?.isTagged
      ) {
        setCopy.delete(id);
        setIsMissingTagModalVisible(true);
      }
      setPrivacySettings(setCopy);
    },
    [currentMeme?.isTagged, currentMeme?.publishSections, privacySettings]
  );

  const closeMemeOptionsModal = () => {
    isLongPress.current = false;
    setModalProperties((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        visible: false,
      };
    });
  };
  const onPressPrivacySettings = () => {
    closeMemeOptionsModal();
    setTimeout(() => {
      privacySheetRef.current?.present();
    }, 10);
  };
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
  useEffect(() => {
    let timeout: NodeJS.Timeout;
    if (route.params.initialTab) {
      timeout = setTimeout(() => {
        setTabIndex(route.params.initialTab as number);
      }, 1200);
    }
    return () => {
      clearTimeout(timeout);
    };
  }, [route.params.initialTab]);

  useEffect(() => {
    if (openAddMeme) {
      const timeout = setTimeout(() => {
        onAddMemes();
        setOpenAddMeme(false);
      }, 500);
      return () => clearTimeout(timeout);
    }
  }, [onAddMemes, openAddMeme]);

  const { refetch } = useFetchUgcProfile({});
  const { data: memeverseData, refetch: refetchMemeverseMemes } =
    useFetchMemesQuery({
      publishSection: 2,
    });
  const { data: memesData, refetch: refetchProfileMemes } = useFetchMemesQuery({
    publishSection: 1,
  });
  const reloadData = useCallback(async () => {
    setIsLoading(true);
    refetchProfileMemes();
    refetchMemeverseMemes();
    refetch();
    setIsLoading(false);
  }, [refetchProfileMemes, refetchMemeverseMemes, refetch]);

  const totalMemeverseMemes = useMemo(() => {
    if (!memeverseData) return 0;
    return memeverseData.pages[0].totalCount;
  }, [memeverseData]);
  const totalProfileMemes = useMemo(() => {
    if (!memesData) return 0;
    return memesData.pages[0].totalCount;
  }, [memesData]);

  const noUgcMemeUploaded = data?.ugcUser.state === 'NO_UGC_MEME_UPLOADED';
  const isFeaturedCreator = data?.ugcUser.type === 'UGC_FEATURED_CREATOR';
  const showFLoatingButton = useRef(true);

  const navigateLeaderboard = () => {
    navigation.navigate('UGC', {
      screen: 'UgcUserLeaderboard',
    });
  };

  const header = (
    <View style={styles.containerWrap}>
      <View style={styles.card}>
        <Show when={isFeaturedCreator}>
          <View style={styles.creatorHandleWrap}>
            <View style={styles.creatorHandleInside}>
              <StyledText style={styles.info} variant="h4">
                {data?.ugcUser?.handleName}
              </StyledText>
              <FastImage
                resizeMode="contain"
                source={require('@images/profile-verification-screen/blue-tick.webp')}
                style={styles.handleVerifiedIcon}
              />
            </View>
            <Pressable
              style={styles.infoIcon}
              onPress={() => infoSheetRef.current?.present()}
            >
              <InfoIcon color={colors.primary.yaleBlue} />
            </Pressable>
          </View>
        </Show>
        <EngagementCard
          rightSwipes={data?.ugcUser.engagementMetrics.rightSwipes ?? ''}
          totalMemes={totalMemeverseMemes}
          type={data?.ugcUser.type ?? 'UGC_NORMAL_CREATOR'}
        />
        <Show when={data?.ugcUser.type === 'UGC_NORMAL_CREATOR'}>
          <CreatorInfo
            showUsersReached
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
        </Show>
        <Show when={!!data?.ugcUser.bio}>
          <StyledText style={styles.info} variant="b2-mi">
            {data?.ugcUser.bio}
          </StyledText>
        </Show>
      </View>
      <Show when={isFeaturedCreator}>
        <Pressable
          style={styles.openLeaderboardWrapper}
          onPress={navigateLeaderboard}
        >
          <LinearGradient
            colors={gradients.extraDarkBlue}
            style={styles.headerGradient}
          />
          {/* <Show
            when={leaderboardIcon != null}
            fallback={
              <FastImage
                source={require('@images/UGCFlow/leaderboard.webp')}
                style={styles.leaderboardIcon}
              />
            }
          > */}
          <FastImage
            source={{ uri: leaderboardIcon ?? '' }}
            style={styles.leaderboardIcon}
          />
          {/* </Show> */}
          <StyledText style={styles.leaderboardText} variant="b2-m">
            {leaderboardData?.ugcStats.rankMessage}
          </StyledText>
          <ArrowIcon color={colors.common.white} size={16} />
        </Pressable>
      </Show>
    </View>
  );

  const onFloatingAddPress = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.UGCMyMemeScreen,
      eventName: 'Add memes',
      properties: {
        from: 'FAB',
        selected_tab: tabIndex === 0 ? 'profile' : 'memeverse',
      },
    });
    onAddMemes();
  };

  const emptyViewOnAddMemes = (tab: string) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.UGCMyMemeScreen,
      eventName: 'Add memes',
      properties: {
        from: 'empty screen',
        selected_tab: tab,
      },
    });
    onAddMemes();
  };

  const shouldShowFloatingButton = useMemo(() => {
    if (noUgcMemeUploaded) return false;
    if (tabIndex === 0 && totalProfileMemes === 0) return false;
    if (tabIndex === 1 && totalMemeverseMemes === 0) return false;
    return (showFLoatingButton.current = true);
  }, [noUgcMemeUploaded, tabIndex, totalMemeverseMemes, totalProfileMemes]);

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
              ref={ugcGridRef}
              header={header}
              renderItem={renderItem}
              setTabIndex={setTabIndex}
              tabIndex={tabIndex}
              onAddMemes={emptyViewOnAddMemes}
            />
            <Show when={shouldShowFloatingButton}>
              <Animated.View
                entering={FadeInDown}
                exiting={FadeOutDown}
                style={styles.floatingButton}
              >
                <FloatingButton
                  colorScheme="blue"
                  icon={
                    <PlusIcon
                      color={colors.common.white}
                      size={dimensions[8]}
                    />
                  }
                  onPress={onFloatingAddPress}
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
        statusBarTranslucent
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
          <DuplicateMemeSheet meme={currentMeme!} onPress={onPressDuplicate} />
        </Show>
      </BottomSheet>
      <BottomSheet ref={editHandleRef} snapPoints={['36%']}>
        <CreateHandleBottomSheet
          handle={data?.ugcUser.handleName}
          onSuccess={() => editHandleRef.current?.dismiss()}
        />
      </BottomSheet>
      <Modal
        statusBarTranslucent
        transparent
        visible={modalProperties?.visible ?? false}
      >
        <MemeOptionsModal
          modalProperties={modalProperties!}
          onClose={closeMemeOptionsModal}
          onPressPrivacySettings={onPressPrivacySettings}
        />
      </Modal>
      <BottomSheet ref={privacySheetRef} onDismiss={onSheetDismiss}>
        <MemePrivacySheet
          id={currentMeme?.ugcMemeId ?? 0}
          privacySettings={privacySettings}
          scope="meme"
          onChange={onChangePrivacySettings}
        />
      </BottomSheet>
      <BottomSheet ref={sizeLimitSheetRef}>
        <SizeLimitBottomSheet />
      </BottomSheet>
      <TagMemeModal
        isVisible={isMissingTagModalVisible}
        onClose={closeTagMemeModal}
        onContinue={onContinueTagMemeModal}
      />
      <BottomSheet ref={infoSheetRef}>
        <UgcDataInfoSheet forFeaturedCreator />
      </BottomSheet>
    </BottomSheetProvider>
  );
};

export default MemeProfileScreen;
