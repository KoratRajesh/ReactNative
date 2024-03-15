import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Dimensions, Modal, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScrollView } from 'react-native-gesture-handler';

import {
  BottomModal,
  BottomModalRef,
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  ScreenFrame,
  ScrollIndicator,
} from '@components';
import {
  ExtraMemes,
  Footer,
  Header,
  MemeFailBottomSheet,
  MenuSheetContent,
  TaggingFlow,
  UploadModal,
} from './components';

import { QueryKeyGenerator } from '@utils';
import { colors, dimensions } from '@foundation';
import { useQueryClient } from '@providers';

import { Props } from './types';
import styles from './styles';
import {
  setInitialMemeData,
  usePrepareUploadData,
  useUgcTaggingHelpers,
} from './utils';

import { AnalyticsManager, EventEnum } from '@managers';
import {
  type MemeTaggingData,
  TagMemeItemData,
  useMemeTaggingData,
  useFetchUgcProfile,
  useUploadMemeMutation,
  useUgcProfileMutation,
  useFetchInitData,
  useScrollPercent,
} from '@hooks';

import Carousel, { ICarouselInstance } from 'react-native-reanimated-carousel';
const screenWidth = Dimensions.get('screen').width;

const MemeTaggingScreen = ({ route, navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };

  const { getDataToUpload } = usePrepareUploadData();

  const [isLoading, setIsLoading] = useState(false);
  const [uploadModalVisible, setUploadModalVisible] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const queryClient = useQueryClient();

  const menuSheetRef = useRef<BottomModalRef>(null);
  const errorSheetRef = useRef<BottomSheetRef>(null);
  const scrollRef = useRef<ScrollView>(null);
  const carouselRef = useRef<ICarouselInstance>(null);
  const preventBackRef = useRef<boolean>(false);

  const { mutateAsync: profileMutation } = useUgcProfileMutation({});
  const { mutateAsync } = useUploadMemeMutation({});

  const {
    addMemeToTaggingFlow,
    invalidateQueries,
    isDataPublishable,
    removeCurrentMeme,
    totalMemes: ugcMemes,
  } = useUgcTaggingHelpers();

  const { data: allUgcRelatedConfigs } = useFetchInitData({
    select: (data) => data.allUgcRelatedConfigs,
  });
  const { scrollPercent, updateScrollPercent } = useScrollPercent({});

  const { data: ugcProfile } = useFetchUgcProfile({
    select: (data) => ({
      permissions: data.ugcUser.permissions,
      defaultPublishSections: data.ugcUser.defaultPublishSections,
    }),
  });

  const onUploadSuccess = useCallback(
    (uploadSections: Set<number>) => {
      setTimeout(() => {
        setIsLoading(false);
        const isUploadingFirstTime =
          ugcProfile?.defaultPublishSections.length === 0;
        if (isUploadingFirstTime) {
          navigation.replace('UGC', { screen: 'Moderation' });
          return;
        }
        const routes = navigation.getState().routes.map((route) => route.name);
        // If we have meme uploaded to only memeverse then we should navigate to memeverse, otherwise profile in all other cases
        const navigateTo = uploadSections.has(1) ? 0 : 1;
        if (routes.includes('MemeProfile')) {
          navigation.goBack();
          route.params.initialTabCallback?.(navigateTo);
        } else {
          navigation.replace('MemeProfile', {
            canGoBack: false,
            initialTab: navigateTo,
            firstUpload: isUploadingFirstTime,
          });
        }
      }, 0);
      setUploadModalVisible(false);
    },
    [navigation, route.params, ugcProfile?.defaultPublishSections.length]
  );

  const { data: memeTaaggingData } = useMemeTaggingData();

  const navigateToPrevScreen = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  }, [navigation]);

  const setInitialTaggingData = useCallback(() => {
    const ugcMemes: Map<number, TagMemeItemData> = new Map();
    route.params.images.forEach((image, index) => {
      ugcMemes.set(index, setInitialMemeData(image, index));
    });
    const keysArray = Array.from(ugcMemes.keys());
    const currentMeme = ugcMemes.get(keysArray[0]) as TagMemeItemData;
    queryClient.setQueryData<MemeTaggingData>(
      QueryKeyGenerator.MemeTaggingData(),
      () => {
        return {
          currentMeme: currentMeme,
          ugcMemes: ugcMemes,
        };
      }
    );
  }, [queryClient, route.params.images]);

  const handleMutations = async () => {
    if (!memeTaaggingData) return;
    setUploadModalVisible(true);
    const startTime = performance.now();
    setIsLoading(true);
    try {
      // todo: improve the flow once keys are changes
      const { user_memes } = await getDataToUpload(
        setUploadProgress,
        allUgcRelatedConfigs?.generateBlurhash ?? false
      );

      const functionsList = [mutateAsync({ payload: { user_memes } })];
      const isUploadingFirstTime =
        ugcProfile?.defaultPublishSections.length === 0;
      if (isUploadingFirstTime) {
        functionsList.push(
          profileMutation({
            payload: { defaultPublishSections: user_memes[0].publish_sections },
          })
        );
      }

      const promiseResults = await Promise.all(functionsList);
      const allSuccess = promiseResults.every((result) => result.success);

      // Check if both mutations were successful
      if (allSuccess) {
        // Call onSuccess function
        const uploadSections = new Set<number>();
        user_memes.forEach((meme) => {
          meme.publish_sections.forEach((section) =>
            uploadSections.add(section)
          );
        });
        onUploadSuccess(uploadSections);
        AnalyticsManager.logEvent({
          eventType: EventEnum.UGCMemeTagScreen,
          eventName: 'Publish Your memes',
          properties: {
            tags: user_memes.map((meme) =>
              meme.tags.map((tag) => ({ id: tag.id, name: tag.name }))
            ),
            profileSections: user_memes.map((meme) => meme.publish_sections),
            totalMemeCount: user_memes.length,
          },
        });
      } else {
        // Handle case where one or both mutations failed
        throw new Error('One or both mutations failed');
      }
    } catch (error) {
      // Handle any errors that occurred during mutations
      console.log(error);
      AnalyticsManager.logEvent({
        eventType: EventEnum.UGCUploadErrorPopup,
        eventName: 'Error popup appeared',
      });
      // Open the bottom sheet or perform error handling
      setIsLoading(false);
      errorSheetRef.current?.present();
    } finally {
      setUploadModalVisible(false);
      const endTime = performance.now();
      console.log('Total time taken (ms):', endTime - startTime);
    }
  };

  const onAddPress = useCallback(
    async (action?: 'add' | 'update') => {
      addMemeToTaggingFlow(action);
    },
    [addMemeToTaggingFlow]
  );

  const crossButtonPress = useCallback(() => {
    if (memeTaaggingData && memeTaaggingData.ugcMemes.size > 1) {
      removeCurrentMeme();
    } else {
      menuSheetRef.current?.present();
    }
    AnalyticsManager.logEvent({
      eventType: EventEnum.UGCMemeTagScreen,
      eventName: 'Meme Cross Button',
    });
  }, [memeTaaggingData, removeCurrentMeme]);

  const onPressRemoveLastMeme = () => {
    menuSheetRef.current?.dismiss();
    // navigate to prev screen
    setTimeout(() => {
      navigateToPrevScreen();
    }, 200);
    AnalyticsManager.logEvent({
      eventType: EventEnum.UGCMemeTagScreen,
      eventName: 'Remove this meme Button',
    });
  };

  const onPressUpdatePhoto = () => {
    menuSheetRef.current?.dismiss();
    onAddPress('update');

    AnalyticsManager.logEvent({
      eventType: EventEnum.UGCMemeTagScreen,
      eventName: 'Update this meme Button',
    });
  };

  const onProgressChange = useCallback(() => {
    if (!carouselRef.current) return;
    const i = carouselRef.current.getCurrentIndex();
    const currentIdentifier = memeTaaggingData?.currentMeme?.identifier ?? 0;

    if (i !== currentIdentifier) {
      queryClient.setQueryData<MemeTaggingData>(
        QueryKeyGenerator.MemeTaggingData(),
        (prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            currentMeme: prev.ugcMemes.get(i) as TagMemeItemData,
          };
        }
      );
    }
  }, [memeTaaggingData?.currentMeme, queryClient]);

  const renderCarouselItem = useCallback(
    ({ item }: { item: [number, TagMemeItemData] }) => {
      console.log('renderCarouselItem---\n', item);
      const [identifier, meme] = item ?? [];
      console.log('renderCarouselItem', identifier, meme);

      return (
        <TaggingFlow
          ref={scrollRef}
          crossButtonPress={crossButtonPress}
          identifier={identifier}
          meme={meme}
          updateScrollPercent={updateScrollPercent}
        />
      );
    },
    [crossButtonPress, updateScrollPercent]
  );

  const throwNavAlert = useCallback(() => {
    Alert.alert(
      'Confirmation Required',
      'Going back will erase your unsaved drafts. Are you sure you want to proceed?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
          onPress: () => {
            return;
          },
        },
        {
          text: 'Go Back',
          onPress: () => {
            preventBackRef.current = true;
            navigateToPrevScreen();
          },
        },
      ]
    );
  }, [navigateToPrevScreen]);

  useEffect(() => {
    setInitialTaggingData();
  }, [setInitialTaggingData]);

  useEffect(() => {
    const listener = navigation.addListener('beforeRemove', (e) => {
      if (e.data.action.type === 'GO_BACK' || e.data.action.type === 'POP') {
        if (isDataPublishable) {
          invalidateQueries();
          return;
        } else if (!preventBackRef.current) {
          e.preventDefault();
          throwNavAlert();
        }
      }
    });
    return listener;
  }, [
    invalidateQueries,
    isDataPublishable,
    navigation,
    queryClient,
    throwNavAlert,
  ]);

  return (
    <BottomSheetProvider>
      <ScreenFrame
        colors={[colors.white, colors.white]}
        screenName="UGC Tagging"
      >
        <View style={styles.scroll}>
          <ScrollIndicator
            height={dimensions[20]}
            scrollPercentProgress={scrollPercent}
          />
        </View>
        <View style={[styles.wrapper, wrapperStyles]}>
          <Header />
          <Carousel
            ref={carouselRef}
            pagingEnabled
            autoPlay={false}
            data={ugcMemes}
            loop={false}
            renderItem={renderCarouselItem}
            style={styles.carousel}
            vertical={false}
            width={screenWidth - 40}
            onProgressChange={onProgressChange}
            onSnapToItem={(index) => {
              queryClient.setQueryData<MemeTaggingData>(
                QueryKeyGenerator.MemeTaggingData(),
                (prev) => {
                  if (!prev) return prev;
                  return {
                    ...prev,
                    currentMeme: prev.ugcMemes.get(index) as TagMemeItemData,
                  };
                }
              );
            }}
          />
        </View>
        <View style={styles.footerWrapper}>
          <ExtraMemes
            onAddPress={() => onAddPress('add')}
            onExtraImagePress={(index) => {
              carouselRef.current?.scrollTo({ index: index, animated: true });
            }}
          />
          <Footer isLoading={isLoading} onPressUpload={handleMutations} />
        </View>
      </ScreenFrame>
      <BottomModal ref={menuSheetRef}>
        <MenuSheetContent
          onPressRemovePhoto={onPressRemoveLastMeme}
          onPressUpdatePhoto={onPressUpdatePhoto}
        />
      </BottomModal>
      <BottomSheet ref={errorSheetRef}>
        <MemeFailBottomSheet
          onPressRetry={() => {
            errorSheetRef.current?.dismiss();
            handleMutations();
          }}
        />
      </BottomSheet>
      <Modal transparent visible={uploadModalVisible}>
        <UploadModal progress={uploadProgress} />
      </Modal>
    </BottomSheetProvider>
  );
};

export default MemeTaggingScreen;
