import { useRef, useState } from 'react';
import { View, RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FlatList } from 'react-native-gesture-handler';
import * as FileSystem from 'expo-file-system';
import Animated from 'react-native-reanimated';
import ImageCropPicker from 'react-native-image-crop-picker';
import { Image } from 'expo-image';

import {
  ArrowIcon,
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  CrossIcon,
  FloatingButton,
  PlusIcon,
  ProfileIcon,
  ScreenFrame,
  Show,
  StyledText,
  TextButton,
  TopNavIconButton,
  UptrendIcon,
} from '@components';
import { EngagementCard } from '@navigation/flows/PostOnboarding/components';
import { colors, dimensions } from '@foundation';
import { styles } from './styles';
import type { Props } from './types';
import {
  useFetchMemeOfficerData,
  useFetchUgcMemes,
  useRefreshOnScreenFocus,
} from '@hooks';
import { DuplicateMemeSheet, MemeItem, MemeListFallback } from './components';
import { UgcMeme } from '@types';
import { CreateHandleBottomSheet } from '../../../UserProfile/screens/UserProfileOverview/components';

const MemeProfileScreen = ({ navigation }: Props) => {
  const [currentMeme, setCurrentMeme] = useState<UgcMeme>();
  const { top } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };
  const scrollRef = useRef<FlatList>(null);
  const duplicateSheetRef = useRef<BottomSheetRef>(null);
  const editHandleRef = useRef<BottomSheetRef>(null);

  const { data, refetch: refetchOfficerData } = useFetchMemeOfficerData({});
  const {
    data: memes,
    refetch,
    isRefetching,
  } = useFetchUgcMemes({ offset: 0 });

  useRefreshOnScreenFocus(refetch);
  const navigateToPrevScreen = () => {
    navigation.navigate('Home', { screen: 'MemeSwipe' });
  };

  const onAddMemes = async () => {
    const memes = await ImageCropPicker.openPicker({
      mediaType: 'any',
      compressImageQuality: 1,
      includeBase64: true,
      multiple: true,
      maxFiles: 4,
      minFiles: 1,
    });
    const images = await Promise.all(
      memes.map(async (img) => {
        const base64 = await FileSystem.readAsStringAsync(img.path, {
          encoding: 'base64',
        });
        return {
          path: img.path,
          mime: img.mime,
          data: base64,
        };
      })
    );
    navigation.navigate('AddTag', { images: images.slice(0, 4) });
  };

  const onPressDuplicate = () => {
    duplicateSheetRef.current?.dismiss();
  };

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
              <Show when={data.ugcUser.type === 'UGC_FEATURED_CREATOR'}>
                <View style={styles.metrics}>
                  <Animated.View
                    style={{
                      flexDirection: 'row',
                      gap: 8,
                      alignItems: 'center',
                    }}
                  >
                    <ProfileIcon color={colors.steelBlue} />
                    <StyledText variant="b2-m">
                      @{data.ugcUser.handleName}
                    </StyledText>
                    <Image
                      source={require('@images/UGCFlow/flyingDodge.webp')}
                      style={styles.dodge}
                    />
                  </Animated.View>
                  <Animated.View
                    style={{
                      flexDirection: 'row',
                      gap: 8,
                      alignItems: 'center',
                    }}
                  >
                    <Show
                      when={data.ugcUser.engagementMetrics.usersReached != '0'}
                    >
                      <>
                        <UptrendIcon color={colors.steelBlue} />
                        <StyledText variant="b2-m">
                          {data.ugcUser.engagementMetrics.usersReached} users
                          reached
                        </StyledText>
                      </>
                    </Show>
                    <TextButton
                      colorScheme="blue"
                      icon={<ArrowIcon size={dimensions[3]} />}
                      label="Edit Handle"
                      onPress={() => editHandleRef.current?.present()}
                    />
                  </Animated.View>
                </View>
              </Show>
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
              <FlatList
                ref={scrollRef}
                data={memes}
                keyExtractor={(_, index) => index.toString()}
                numColumns={2}
                scrollEventThrottle={16}
                showsVerticalScrollIndicator={false}
                refreshControl={
                  <RefreshControl
                    refreshing={isRefetching}
                    onRefresh={() => {
                      refetch();
                      refetchOfficerData();
                    }}
                  />
                }
                renderItem={({ item }) => {
                  return (
                    <MemeItem
                      item={item}
                      onPressRejected={(item) => {
                        if (
                          item.state === 'DUPLICATE' ||
                          item.state === 'REJECTED'
                        ) {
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
                              },
                            },
                          });
                        }
                      }}
                    />
                  );
                }}
              />
            </Show>

            <Animated.View style={styles.floatingButton}>
              <FloatingButton
                colorScheme="blue"
                colorVariant="gradient"
                icon={<PlusIcon color={colors.white} size={dimensions[8]} />}
                onPress={() => onAddMemes()}
              />
            </Animated.View>
          </View>
        </Show>
      </ScreenFrame>
      <BottomSheet ref={duplicateSheetRef} pressBehaviour="none">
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
