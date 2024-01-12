import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Modal, Platform, RefreshControl, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';

import {
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  CrossIcon,
  FloatingButton,
  OutlinedText,
  PlusIcon,
  ScreenFrame,
  Show,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import {
  useFetchMemeOfficerData,
  useFetchUgcMemes,
  useRefreshByUser,
  useUploadMemesFromGallery,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { EngagementCard } from '@navigation/flows/PostOnboarding/components';
import { UgcMeme } from '@types';
import AnimatedLottieView from 'lottie-react-native';
import { CreateHandleBottomSheet } from '../../../UserProfile/screens/UserProfileOverview/components';
import { CreatorInfo } from '../../components';
import {
  DuplicateMemeSheet,
  MemeItem,
  MemeListFallback,
  MemeOptionsModal,
} from './components';
import { styles } from './styles';
import type { ModalProperties, Props } from './types';

const initialModalData: ModalProperties = {
  coordinates: {
    x: 0,
    y: 0,
  },
  showOptions: false,
  visible: false,
};

const MemeProfileScreen = ({ navigation, route }: Props) => {
  const [currentMeme, setCurrentMeme] = useState<UgcMeme>();
  const { top } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };
  const duplicateSheetRef = useRef<BottomSheetRef>(null);
  const editHandleRef = useRef<BottomSheetRef>(null);
  const { getMemeFromGallery } = useUploadMemesFromGallery();
  const [isFlatlistViewLoaded, setIsFlatlistViewLoaded] = useState(false);
  const [modalProperties, setModalProperties] =
    useState<ModalProperties>(initialModalData);

  const { data, refetch: refetchOfficerData } = useFetchMemeOfficerData({});
  const {
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    data: memesData,
    refetch,
  } = useFetchUgcMemes();
  const refetchData = async () => {
    refetch();
    refetchOfficerData();
  };
  const { isRefetchingByUser, refetchByUser } = useRefreshByUser(refetchData);
  const flatlistViewRef = useRef<View>(null);

  const ugcMemes = useMemo(() => {
    if (!memesData) return [];
    return memesData.pages.flatMap((page) => page.memes);
  }, [memesData]);

  const navigateToPrevScreen = () => {
    if (navigation.canGoBack() && route.params.canGoBack) {
      navigation.goBack();
    } else {
      navigation.navigate('Home', { screen: 'MemeSwipe' });
    }
    AnalyticsManager.logEvent({
      eventType: EventEnum.UGCMyMemeScreen,
      eventName: 'Back Button',
    });
  };

  // Function to handle loading more data on reaching the end of the list
  const handleLoadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  const onAddMemes = async () => {
    const images = await getMemeFromGallery({
      maxFiles: 4,
      canUploadVideo: data?.ugcUser.permissions.uploads.video,
    });

    if (!images) return;
    setTimeout(() => {
      navigation.navigate('MemeTagging', { images: images.slice(0, 4) });
    }, 0);
    AnalyticsManager.logEvent({
      eventType: EventEnum.UGCMyMemeScreen,
      eventName: 'Upload a meme',
    });
  };

  const onPressDuplicate = () => {
    duplicateSheetRef.current?.dismiss();
    AnalyticsManager.logEvent({
      eventType: EventEnum.UGCDuplicateMeme,
      eventName: 'Appeared',
      properties: { ugcMemeId: currentMeme?.ugcMemeId },
    });
  };

  const onPressMeme = useCallback(
    (item) => {
      if (item.state === 'DUPLICATE' || item.state === 'REJECTED') {
        setCurrentMeme(item);
        duplicateSheetRef.current?.present();
      } else {
        navigation.navigate('Shared', {
          screen: 'SingleMeme',
          params: {
            meme: {
              id: item.postId,
              shareUrl: item.shareUrl,
              type: item.type,
              url: item.url,
              bookmark: false,
              ugcMemeId: item.ugcMemeId,
              screen: 'UGC My Meme Screen',
            },
          },
        });
        AnalyticsManager.logEvent({
          eventType: EventEnum.UGCMyMemeScreen,
          eventName: 'Expand a meme',
          properties: { ugcMemeId: item.ugcMemeId },
        });
      }
    },
    [navigation]
  );
  const renderFooter = () => {
    if (!hasNextPage) return null;
    return (
      <View style={{ padding: 16 }}>
        {isFetchingNextPage ? (
          <AnimatedLottieView
            autoPlay
            loop
            source={require('@lottie/common/loader.json')}
            style={{
              height: 80,
              width: 80,
              alignSelf: 'center',
            }}
          />
        ) : null}
      </View>
    );
  };

  const renderItem = useCallback(
    ({ item }) => {
      return <MemeItem item={item} onPressRejected={() => onPressMeme(item)} />;
    },
    [onPressMeme]
  );

  const checkRef = useRef(true);
  const handleBackPress = () =>
    navigation.addListener('beforeRemove', (event) => {
      const isGoBackAction = event.data.action.type === 'GO_BACK';
      const isPopAction = event.data.action.type === 'POP';
      const shouldPreventDefault = Platform.OS === 'android' && isGoBackAction;

      if (isGoBackAction || isPopAction) {
        checkRef.current = false;
        if (shouldPreventDefault) {
          event.preventDefault();
        }
        navigation.navigate('Home', { screen: 'MemeSwipe' });
      }
    });

  useEffect(handleBackPress, [navigation]);
  useEffect(() => {
    console.log('reached');
    if (flatlistViewRef.current) {
      flatlistViewRef.current.measure((_, __, ___, ____, pageX, pageY) => {
        if (ugcMemes.length < 1) return;
        setModalProperties({
          coordinates: {
            x: pageX,
            y: pageY,
          },
          showOptions: false,
          visible: true,
          meme: ugcMemes[0],
        });
      });
    }
  }, [isFlatlistViewLoaded, ugcMemes]);

  if (!ugcMemes || !data) {
    return <ScreenFrame />;
  }

  return (
    <BottomSheetProvider>
      <ScreenFrame screenName="Meme Profile Screen">
        <Show when={!!data}>
          <View style={[styles.wrapper, wrapperStyles]}>
            <View style={styles.header}>
              <TopNavIconButton
                icon={
                  <CrossIcon color={colors.steelBlue} size={dimensions[5]} />
                }
                onPress={navigateToPrevScreen}
              />
              <OutlinedText variant="h2-pro">Your Memes</OutlinedText>
            </View>
            <View style={styles.card}>
              <EngagementCard
                badgeUrl={data.ugcUser.badgeUrl}
                parent="user profile"
                rightSwipes={data.ugcUser.engagementMetrics.rightSwipes}
                totalMemes={data.ugcUser.totalMemes}
                type={data.ugcUser.type}
              />
              <CreatorInfo
                handleName={data.ugcUser.handleName}
                type={data.ugcUser.type}
                usersReached={data.ugcUser.engagementMetrics.usersReached}
                onPressHandle={() => {
                  AnalyticsManager.logEvent({
                    eventType: EventEnum.UGCMyMemeScreen,
                    eventName: 'Edit Handle',
                  });
                  editHandleRef.current?.present();
                }}
              />
            </View>
            <View style={styles.recentHeader}>
              <FastImage
                source={require('@images/UGCFlow/flashIcon.webp')}
                style={{ height: 16, width: 12 }}
              />
              <StyledText variant="h4">Your recent memes</StyledText>
            </View>
            <View
              ref={flatlistViewRef}
              collapsable={false}
              style={{ flex: 1 }}
              onLayout={() => {
                setIsFlatlistViewLoaded(true);
              }}
            >
              <FlashList
                ListFooterComponent={renderFooter}
                data={ugcMemes}
                estimatedItemSize={50}
                keyExtractor={(item) => item.ugcMemeId.toString()}
                numColumns={2}
                renderItem={renderItem}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                  <MemeListFallback onAddMemes={onAddMemes} />
                }
                refreshControl={
                  <RefreshControl
                    refreshing={isRefetchingByUser}
                    onRefresh={refetchByUser}
                  />
                }
                onEndReached={handleLoadMore}
                onEndReachedThreshold={0.1}
              />
            </View>
            <Show when={ugcMemes.length > 0}>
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
      <BottomSheet ref={duplicateSheetRef}>
        <Show when={!!currentMeme}>
          <DuplicateMemeSheet meme={currentMeme!} onPress={onPressDuplicate} />
        </Show>
      </BottomSheet>
      <BottomSheet ref={editHandleRef}>
        <CreateHandleBottomSheet
          handle={data.ugcUser.handleName}
          onSuccess={() => editHandleRef.current?.dismiss()}
        />
      </BottomSheet>
      <Modal
        transparent
        animationType="fade"
        visible={modalProperties?.visible}
      >
        <MemeOptionsModal
          modalProperties={modalProperties}
          onClose={() => {
            setModalProperties((prev) => ({
              ...prev,
              visible: false,
            }));
          }}
        />
      </Modal>
    </BottomSheetProvider>
  );
};

export default MemeProfileScreen;
