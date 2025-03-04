import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Modal, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScrollView } from 'react-native-gesture-handler';

import {
  BottomModal,
  BottomModalRef,
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  CenterModal,
  CenterModalRef,
  Divider,
  ScreenFrame,
  ScrollIndicator,
  Show,
} from '@components';
import {
  CategoryTags,
  Footer,
  Header,
  MemeFailBottomSheet,
  MemeSourceSection,
  MenuSheetContent,
  SelectableTags,
  TopMeme,
  UploadedTopMeme,
  UploadModal,
} from './components';

import { QueryKeyGenerator } from '@utils';
import { dimensions, gradients } from '@foundation';
import { useQueryClient } from '@providers';

import { Props } from './types';
import styles from './styles';
import { getSelectedTags, setInitialMemeData } from './utils';

import { AnalyticsManager, EventEnum } from '@managers';
import {
  useFetchAllUgcTags,
  type MemeTaggingData,
  TagMemeItemData,
  useMemeTaggingData,
  useFetchUgcProfile,
  useUploadMemeMutation,
  useUploadMemesFromGallery,
  useUgcProfileMutation,
  useFetchInitData,
  useScrollPercent,
  useTogglePublishSectionMutation,
  useFetchMemesQuery,
} from '@hooks';
import { CommonTags } from '@api/v3/ugc/types';
import { AllUgcTagsData } from '@hooks/ugc/useFetchAllUgcTags';
import { getSelectedSeedsV2 } from '../../utils';
import { ConfirmationModal } from '@navigation/flows/Onboarding/components';

const emptyTag = {
  header: '',
  sectionType: '',
  seeds: [],
  selectMax: 0,
  selectMin: 0,
};

const MemeTaggingScreen = ({ route, navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };
  const [isLoading, setIsLoading] = useState(false);
  const [uploadModalVisible, setUploadModalVisible] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const confirmationModalRef = useRef<CenterModalRef>(null);

  const queryClient = useQueryClient();

  const menuSheetRef = useRef<BottomModalRef>(null);
  const errorSheetRef = useRef<BottomSheetRef>(null);
  const scrollRef = useRef<ScrollView>(null);
  const preventBackRef = useRef<boolean>(false);
  const { getMemeFromGallery } = useUploadMemesFromGallery();
  const { data: configData } = useFetchInitData({
    select: (data) => ({
      allUgcRelatedConfigs: data.allUgcRelatedConfigs,
      awsUploadSources: data.awsUploadSources,
    }),
  });
  const { scrollPercent, updateScrollPercent } = useScrollPercent({});
  const uploadedMeme = route.params.meme;

  const { data: ugcProfile, refetch } = useFetchUgcProfile({
    select: (data) => ({
      permissions: data.ugcUser.permissions,
      defaultPublishSections: data.ugcUser.defaultPublishSections,
    }),
  });

  const { mutate: updateTags } = useTogglePublishSectionMutation({
    onSuccess: () => {
      reloadData();
    },
  });
  const { refetch: refetchMemeverse } = useFetchMemesQuery({
    publishSection: 2,
  });
  const { refetch: refetchProfile } = useFetchMemesQuery({
    publishSection: 1,
  });
  const reloadData = useCallback(async () => {
    setIsLoading(true);
    await refetchMemeverse();
    await refetchProfile();
    await refetch();
    setIsLoading(false);
  }, [refetchProfile, refetchMemeverse, refetch]);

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
          preventBackRef.current = true;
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

  const { mutateAsync: profileMutation } = useUgcProfileMutation({});
  const { mutateAsync } = useUploadMemeMutation({});

  const { data: tagsData } = useFetchAllUgcTags();
  const { data: memeTaaggingData } = useMemeTaggingData();
  const { data: currentMeme } = useMemeTaggingData({
    select: (data) => data.currentMeme,
  });
  const [isForMyProfileOnly, setIsForMyProfileOnly] = useState(true);

  const miscTagsToRender: CommonTags = useMemo(() => {
    if (!tagsData)
      // TODO: this case should ideally never come but need to handle in a better way
      return emptyTag;
    else {
      return tagsData.filterSeeds;
    }
  }, [tagsData]);

  const langTagsToRender: CommonTags = useMemo(() => {
    if (!tagsData)
      // TODO: this case should ideally never come but need to handle in a better way
      return emptyTag;
    else {
      return tagsData.languageSeeds;
    }
  }, [tagsData]);

  const navigateToPrevScreen = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  }, [navigation]);

  const setInitialTaggingData = useCallback(() => {
    const ugcMemes: Map<number, TagMemeItemData> = new Map();
    if (route.params.images) {
      route.params.images.forEach((image, index) => {
        ugcMemes.set(index, setInitialMemeData(image, index));
      });
    } else {
      ugcMemes.set(0, setInitialMemeData(route.params.images, 0));
    }
    if (uploadedMeme) {
      ugcMemes.set(0, setInitialMemeData({ mime: '', path: '' }, 0));
    }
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
  }, [queryClient, route.params.images, uploadedMeme]);

  // const removeCurrentMeme = () => {
  //   const mapCopy = new Map(memeTaaggingData?.ugcMemes);
  //   const memeId = memeTaaggingData?.currentMeme.identifier as number;
  //   const keysArray = Array.from(mapCopy.keys());
  //   mapCopy.delete(memeId);

  //   let newCurrentMeme: TagMemeItemData | undefined = undefined;

  //   if (keysArray.length > 0) {
  //     const currentIndex = keysArray.indexOf(memeId);
  //     if (currentIndex === 0) {
  //       // If the removed item was the first one, set `currentMeme` to the next item
  //       newCurrentMeme = mapCopy.get(keysArray[1]);
  //     } else if (currentIndex > 0) {
  //       // If the removed item was not the first one, set `currentMeme` to the previous item
  //       newCurrentMeme = mapCopy.get(keysArray[currentIndex - 1]);
  //     }
  //   }
  //   queryClient.setQueryData<MemeTaggingData>(
  //     QueryKeyGenerator.MemeTaggingData(),
  //     (previousData: MemeTaggingData) => {
  //       return {
  //         ...previousData,
  //         ugcMemes: mapCopy,
  //         currentMeme: newCurrentMeme as TagMemeItemData,
  //       };
  //     }
  //   );
  // };

  const handleMutations = () => {
    if (uploadedMeme) {
      handleUpdateMemeMutations();
    } else {
      handleNewMemeMutations();
    }
  };

  const handleNewMemeMutations = async () => {
    if (!memeTaaggingData) return;
    setUploadModalVisible(true);
    const startTime = performance.now();
    setIsLoading(true);
    try {
      // todo: improve the flow once keys are changes
      const { user_memes } = await getSelectedTags(
        memeTaaggingData,
        setUploadProgress,
        configData?.allUgcRelatedConfigs?.generateBlurhash ?? false
      );

      console.log('=====> data: data ==> ' + JSON.stringify(user_memes));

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

  const handleUpdateMemeMutations = async () => {
    if (!memeTaaggingData) return;
    setUploadModalVisible(true);
    const startTime = performance.now();
    setIsLoading(true);
    try {
      const { user_memes } = await getSelectedTags(
        memeTaaggingData,
        setUploadProgress,
        configData?.allUgcRelatedConfigs?.generateBlurhash ?? false,
        true
      );
      console.log('=====> data: data ==> ' + JSON.stringify(user_memes));
      const selectedTags = user_memes.length > 0 ? user_memes[0].tags : [];
      const publishSections =
        user_memes.length > 0 ? user_memes[0].publish_sections : [];
      if (
        uploadedMeme?.ugcMemeId &&
        selectedTags.length > 0 &&
        publishSections.length > 0
      ) {
        updateTags({
          tags: selectedTags,
          publish_sections: publishSections,
          memeId: uploadedMeme?.ugcMemeId,
        });

        // Call onSuccess function
        const uploadSections = new Set<number>();
        user_memes.forEach((meme) => {
          meme.publish_sections.forEach((section) =>
            uploadSections.add(section)
          );
        });
        onUploadSuccess(uploadSections);
      }
    } catch (error) {
      // Handle any errors that occurred during mutations
      console.log(error);
      // Open the bottom sheet or perform error handling
      setIsLoading(false);
      errorSheetRef.current?.present();
    } finally {
      setUploadModalVisible(false);
      const endTime = performance.now();
      console.log('Total time taken (ms):', endTime - startTime);
    }
  };

  const onAddPress = async (action?: 'add' | 'update') => {
    const isUploadingFirstTime =
      ugcProfile?.defaultPublishSections.length === 0;
    const maxAllowed = isUploadingFirstTime ? 1 : 1;
    const maxToSelect =
      maxAllowed - (memeTaaggingData ? memeTaaggingData.ugcMemes.size : 0);
    const maxFiles = action === 'update' ? maxAllowed : maxToSelect;

    const images = await getMemeFromGallery({
      multiSelection: false,
      maxFiles,
      canUploadVideo: ugcProfile?.permissions?.uploads.video,
    });
    if (!images) return;

    const mapCopy = new Map(memeTaaggingData?.ugcMemes);
    if (action === 'update') {
      mapCopy.delete(memeTaaggingData?.currentMeme.identifier as number);
    }

    // Find the maximum key in the map
    const maxKey = Math.max(...Array.from(mapCopy.keys()), -1);

    images.slice(0, maxToSelect).forEach((image, index) => {
      // Generate the next key by adding 1 to the maximum key
      const nextKey = maxKey + 1 + index;
      mapCopy.set(nextKey, setInitialMemeData(image, nextKey));
    });

    const keysArray = Array.from(mapCopy.keys());
    queryClient.setQueryData<MemeTaggingData>(
      QueryKeyGenerator.MemeTaggingData(),
      (previousData: MemeTaggingData) => {
        return {
          ...previousData,
          ugcMemes: mapCopy,
          currentMeme: mapCopy.get(keysArray[0]) as TagMemeItemData,
        };
      }
    );
  };

  // const crossButtonPress = () => {
  //   if (memeTaaggingData && memeTaaggingData.ugcMemes.size > 1) {
  //     removeCurrentMeme();
  //   } else {
  //     menuSheetRef.current?.present();
  //   }
  //   AnalyticsManager.logEvent({
  //     eventType: EventEnum.UGCMemeTagScreen,
  //     eventName: 'Meme Cross Button',
  //   });
  // };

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
  const invalidateQueries = useCallback(() => {
    queryClient.invalidateQueries({
      exact: true,
      queryKey: QueryKeyGenerator.MemeTaggingData(),
    });
    queryClient.setQueryData(
      QueryKeyGenerator.AllUgcTags(),
      (prev: AllUgcTagsData) => {
        if (!prev) return prev;
        const updatedSeeds = prev.memeVibeSeeds.seeds.map((seed) => ({
          ...seed,
          // groups: seed.groups.filter((group) => !group.fromSearch), //TODO:
        }));

        return {
          ...prev,
          categories: {
            ...prev.memeVibeSeeds,
            seeds: updatedSeeds,
          },
        };
      }
    );
  }, [queryClient]);
  const miscMin = useMemo(() => {
    return tagsData?.filterSeeds.selectMin ?? 0;
  }, [tagsData]);
  const categoryMin = useMemo(() => {
    return tagsData?.memeVibeSeeds.selectMin ?? 0;
  }, [tagsData]);
  const langMin = useMemo(() => {
    return tagsData?.languageSeeds.selectMin ?? 0;
  }, [tagsData]);
  const isDataPublishable = useCallback(() => {
    if (!memeTaaggingData) return false;
    const validityArray = [...memeTaaggingData.ugcMemes.values()].map(
      (meme) => {
        const selectedCategpryLength = getSelectedSeedsV2(meme).length;
        const isValid =
          meme.languages.size >= langMin &&
          meme.miscTags.size >= miscMin &&
          selectedCategpryLength >= categoryMin;
        return isValid;
      }
    );
    return !validityArray.includes(false);
  }, [categoryMin, langMin, memeTaaggingData, miscMin]);

  const onPressCancel = () => {
    confirmationModalRef.current?.dismiss();
  };
  const onPressConfirm = useCallback(() => {
    preventBackRef.current = true;
    navigateToPrevScreen();
  }, [navigateToPrevScreen]);

  const throwNavAlert = useCallback(() => {
    confirmationModalRef.current?.present();
  }, []);

  useEffect(() => {
    setInitialTaggingData();
  }, [setInitialTaggingData]);

  useEffect(() => {
    const listener = navigation.addListener('beforeRemove', (e) => {
      if (e.data.action.type === 'GO_BACK' || e.data.action.type === 'POP') {
        if (isDataPublishable()) {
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

  useEffect(() => {
    setIsForMyProfileOnly(!currentMeme?.publishSections?.has(2));
  }, [currentMeme?.publishSections, isForMyProfileOnly]);

  return (
    <BottomSheetProvider>
      <ScreenFrame colors={gradients.primaryWhite} screenName="UGC Tagging">
        <View style={styles.scroll}>
          <ScrollIndicator
            height={dimensions[20]}
            scrollPercentProgress={scrollPercent}
          />
        </View>
        <View style={[styles.wrapper, wrapperStyles]}>
          <Header />
          <ScrollView
            ref={scrollRef}
            bounces={false}
            contentContainerStyle={styles.contentContainerStyle}
            showsVerticalScrollIndicator={false}
            onScroll={updateScrollPercent}
          >
            <Show fallback={<TopMeme />} when={!!uploadedMeme}>
              <UploadedTopMeme imageUrl={uploadedMeme?.url ?? ''} />
            </Show>
            <View style={styles.tagsWrapper}>
              <MemeSourceSection />
              <Show when={!isForMyProfileOnly}>
                <>
                  <Divider />
                  <SelectableTags
                    header="Select if applicable"
                    tags={miscTagsToRender}
                    type="miscTags"
                  />
                  <Divider />
                  <SelectableTags
                    header="Meme language"
                    tags={langTagsToRender}
                    type="languages"
                  />
                  <Divider />
                  <CategoryTags />
                </>
              </Show>
            </View>
          </ScrollView>
        </View>
        <View style={styles.footerWrapper}>
          {/* <ExtraMemes onAddPress={() => onAddPress('add')} /> */}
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
      <Modal statusBarTranslucent transparent visible={uploadModalVisible}>
        <UploadModal progress={uploadProgress} />
      </Modal>
      <CenterModal ref={confirmationModalRef}>
        <ConfirmationModal
          cancelText="Cancel"
          confirmText="Go back"
          highlightWords={[]}
          subtitle="Going back will erase your unsaved drafts. Are you sure you want to procced?"
          title={`Confirmation required`}
          onCancel={onPressCancel}
          onConfirm={onPressConfirm}
        />
      </CenterModal>
    </BottomSheetProvider>
  );
};

export default MemeTaggingScreen;
