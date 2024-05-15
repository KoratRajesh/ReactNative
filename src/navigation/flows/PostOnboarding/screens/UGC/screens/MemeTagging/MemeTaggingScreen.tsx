import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Modal, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScrollView } from 'react-native-gesture-handler';

import {
  BottomModal,
  BottomModalRef,
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  Divider,
  ScreenFrame,
  ScrollIndicator,
} from '@components';
import {
  CategoryTags,
  ExtraMemes,
  Footer,
  Header,
  MemeFailBottomSheet,
  MemeSourceSection,
  MenuSheetContent,
  SelectableTags,
  TopMeme,
  UploadModal,
} from './components';

import { QueryKeyGenerator } from '@utils';
import { colors, dimensions } from '@foundation';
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
} from '@hooks';
import { CommonTags } from '@api/v3/ugc/types';
import { AllUgcTagsData } from '@hooks/ugc/useFetchAllUgcTags';
import { getSelectedSeedsV2 } from '../../utils';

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

  const { mutateAsync: profileMutation } = useUgcProfileMutation({});
  const { mutateAsync } = useUploadMemeMutation({});

  const { data: tagsData } = useFetchAllUgcTags();
  const { data: memeTaaggingData } = useMemeTaggingData();

  const miscTagsToRender: CommonTags = useMemo(() => {
    if (!tagsData)
      // TODO: this case should ideally never come but need to handle in a better way
      return emptyTag;
    else {
      return tagsData.miscTags;
    }
  }, [tagsData]);

  const langTagsToRender: CommonTags = useMemo(() => {
    if (!tagsData)
      // TODO: this case should ideally never come but need to handle in a better way
      return emptyTag;
    else {
      return tagsData.languages;
    }
  }, [tagsData]);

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

  const removeCurrentMeme = () => {
    const mapCopy = new Map(memeTaaggingData?.ugcMemes);
    const memeId = memeTaaggingData?.currentMeme.identifier as number;
    const keysArray = Array.from(mapCopy.keys());
    mapCopy.delete(memeId);

    let newCurrentMeme: TagMemeItemData | undefined = undefined;

    if (keysArray.length > 0) {
      const currentIndex = keysArray.indexOf(memeId);
      if (currentIndex === 0) {
        // If the removed item was the first one, set `currentMeme` to the next item
        newCurrentMeme = mapCopy.get(keysArray[1]);
      } else if (currentIndex > 0) {
        // If the removed item was not the first one, set `currentMeme` to the previous item
        newCurrentMeme = mapCopy.get(keysArray[currentIndex - 1]);
      }
    }
    queryClient.setQueryData<MemeTaggingData>(
      QueryKeyGenerator.MemeTaggingData(),
      (previousData: MemeTaggingData) => {
        return {
          ...previousData,
          ugcMemes: mapCopy,
          currentMeme: newCurrentMeme as TagMemeItemData,
        };
      }
    );
  };
  const handleMutations = async () => {
    if (!memeTaaggingData) return;
    setUploadModalVisible(true);
    const startTime = performance.now();
    setIsLoading(true);
    try {
      // todo: improve the flow once keys are changes
      const { user_memes } = await getSelectedTags(
        memeTaaggingData,
        setUploadProgress,
        configData?.allUgcRelatedConfigs?.generateBlurhash ?? false,
        configData ? configData.awsUploadSources['ugc_memes'] : false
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

  const onAddPress = async (action?: 'add' | 'update') => {
    const isUploadingFirstTime =
      ugcProfile?.defaultPublishSections.length === 0;
    const maxAllowed = isUploadingFirstTime ? 1 : 4;
    const maxToSelect =
      maxAllowed - (memeTaaggingData ? memeTaaggingData.ugcMemes.size : 0);
    const maxFiles = action === 'update' ? maxAllowed : maxToSelect;

    const images = await getMemeFromGallery({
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

  const crossButtonPress = () => {
    if (memeTaaggingData && memeTaaggingData.ugcMemes.size > 1) {
      removeCurrentMeme();
    } else {
      menuSheetRef.current?.present();
    }
    AnalyticsManager.logEvent({
      eventType: EventEnum.UGCMemeTagScreen,
      eventName: 'Meme Cross Button',
    });
  };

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
        const updatedSeeds = prev.categories.seeds.map((seed) => ({
          ...seed,
          groups: seed.groups.filter((group) => !group.fromSearch),
        }));

        return {
          ...prev,
          categories: {
            ...prev.categories,
            seeds: updatedSeeds,
          },
        };
      }
    );
  }, [queryClient]);
  const miscMin = useMemo(() => {
    return tagsData?.miscTags.selectMin ?? 0;
  }, [tagsData]);
  const categoryMin = useMemo(() => {
    return tagsData?.categories.selectMin ?? 0;
  }, [tagsData]);
  const langMin = useMemo(() => {
    return tagsData?.languages.selectMin ?? 0;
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
          <ScrollView
            ref={scrollRef}
            bounces={false}
            contentContainerStyle={{ paddingBottom: 30 }}
            showsVerticalScrollIndicator={false}
            onScroll={updateScrollPercent}
          >
            <TopMeme crossButtonPress={crossButtonPress} />
            <View style={styles.tagsWrapper}>
              <SelectableTags
                tags={miscTagsToRender as CommonTags}
                type="miscTags"
              />
              <Divider />
              <SelectableTags
                tags={langTagsToRender as CommonTags}
                type="languages"
              />
              <Divider />
              <CategoryTags />
              <Divider />
              <MemeSourceSection />
            </View>
          </ScrollView>
        </View>
        <View style={styles.footerWrapper}>
          <ExtraMemes onAddPress={() => onAddPress('add')} />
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
