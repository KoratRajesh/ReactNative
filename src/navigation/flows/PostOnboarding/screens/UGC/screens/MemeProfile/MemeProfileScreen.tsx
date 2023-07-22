import { useRef, useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated from 'react-native-reanimated';
import { Image } from 'expo-image';

import {
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  CrossIcon,
  FloatingButton,
  PlusIcon,
  ScreenFrame,
  Show,
  StyledText,
  TopNavIconButton,
} from '@components';
import { EngagementCard } from '@navigation/flows/PostOnboarding/components';
import { colors, dimensions } from '@foundation';
import { styles } from './styles';
import type { Props } from './types';
import {
  useFetchMemeOfficerData,
  useFetchUgcMemes,
  useRefreshByUser,
  useRefreshOnScreenFocus,
} from '@hooks';
import { DuplicateMemeSheet, MemeItem, MemeListFallback } from './components';
import { UgcMeme } from '@types';
import { CreateHandleBottomSheet } from '../../../UserProfile/screens/UserProfileOverview/components';
import { getMemeFromGallery } from '@utils';
import { AnalyticsManager, EventEnum } from '@managers';
import { FlashList } from '@shopify/flash-list';
import { RefreshControl } from 'react-native-gesture-handler';
import { CreatorInfo } from '../../components';

const MemeProfileScreen = ({ navigation, route }: Props) => {
  const [currentMeme, setCurrentMeme] = useState<UgcMeme>();
  const { top } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };
  const scrollRef = useRef<FlashList<UgcMeme>>(null);
  const duplicateSheetRef = useRef<BottomSheetRef>(null);
  const editHandleRef = useRef<BottomSheetRef>(null);

  const { data, refetch: refetchOfficerData } = useFetchMemeOfficerData({});
  const { data: memes, refetch } = useFetchUgcMemes({ offset: 0 });
  const refetchData = async () => {
    refetch();
    refetchOfficerData();
  };
  const { isRefetchingByUser, refetchByUser } = useRefreshByUser(refetchData);

  useRefreshOnScreenFocus(refetchData);
  const navigateToPrevScreen = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.UGCMyMemeScreen,
      eventName: 'Back Button',
    });
    if (navigation.canGoBack() && route.params.canGoBack) {
      navigation.goBack();
    } else {
      navigation.navigate('Home', { screen: 'MemeSwipe' });
    }
  };

  const onAddMemes = async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.UGCMyMemeScreen,
      eventName: 'Upload a meme',
    });
    const images = await getMemeFromGallery({
      maxFiles: 4,
      canUploadVideo: data?.ugcUser.permissions.uploads.video,
    });
    setTimeout(() => {
      navigation.navigate('AddTag', { images: images.slice(0, 4) });
    }, 0);
  };

  const onPressDuplicate = () => {
    duplicateSheetRef.current?.dismiss();
  };

  const onPressMeme = (item) => {
    if (item.state === 'DUPLICATE' || item.state === 'REJECTED') {
      setCurrentMeme(item);
      duplicateSheetRef.current?.present();
    } else {
      AnalyticsManager.logEvent({
        eventType: EventEnum.UGCMyMemeScreen,
        eventName: 'Expand a meme',
        properties: { ugcMemeId: item.ugcMemeId },
      });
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
          },
        },
      });
    }
  };

  // useEffect(() => {
  //   navigation.addListener('beforeRemove', (e) => {
  //     e.preventDefault();
  //   });
  // }, [navigation]);

  if (!memes || !data) {
    return <ScreenFrame />;
  }

  return (
    <BottomSheetProvider>
      <ScreenFrame>
        <Show when={!!data}>
          <View style={[styles.wrapper, wrapperStyles]}>
            <View style={styles.header}>
              <TopNavIconButton
                icon={
                  <CrossIcon color={colors.steelBlue} size={dimensions[4]} />
                }
                onPress={navigateToPrevScreen}
              />
              <StyledText variant="h2">Your Memes</StyledText>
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
            <View
              style={{
                paddingHorizontal: 20,
                flexDirection: 'row',
                gap: 5,
                alignItems: 'center',
                marginBottom: 16,
              }}
            >
              <Image
                source={require('@images/UGCFlow/flashIcon.webp')}
                style={{ height: 16, width: 12 }}
              />
              <StyledText variant="h4">Your recent memes</StyledText>
            </View>
            <Show
              fallback={<MemeListFallback onAddMemes={onAddMemes} />}
              when={memes.length > 0}
            >
              <FlashList
                ref={scrollRef}
                data={memes}
                estimatedItemSize={182}
                keyExtractor={(_, index) => index.toString()}
                numColumns={2}
                scrollEventThrottle={16}
                showsVerticalScrollIndicator={false}
                refreshControl={
                  <RefreshControl
                    refreshing={isRefetchingByUser}
                    onRefresh={refetchByUser}
                  />
                }
                renderItem={({ item, index }) => {
                  return (
                    <MemeItem
                      index={index}
                      item={item}
                      onPressRejected={() => onPressMeme(item)}
                    />
                  );
                }}
              />
            </Show>
            <Show when={memes.length > 0}>
              <Animated.View style={styles.floatingButton}>
                <FloatingButton
                  colorScheme="blue"
                  colorVariant="gradient"
                  icon={<PlusIcon color={colors.white} size={dimensions[8]} />}
                  onPress={() => onAddMemes()}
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
    </BottomSheetProvider>
  );
};

export default MemeProfileScreen;
