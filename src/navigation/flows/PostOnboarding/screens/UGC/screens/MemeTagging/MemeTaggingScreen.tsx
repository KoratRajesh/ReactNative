import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Modal, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScrollView } from 'react-native-gesture-handler';

import {
  BottomMenuSheet,
  BottomMenuSheetRef,
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  Divider,
  ScreenFrame,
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
import { setInitialMemeData } from './utils';

import { AnalyticsManager, EventEnum } from '@managers';
import {
  useFetchAllUgcTags,
  type MemeTaggingData,
  TagMemeItemData,
  useMemeTaggingData,
  useFetchUgcProfile,
  useUploadMemeMutation,
  useUploadMemesFromGallery,
  useFetchInitData,
} from '@hooks';
import { NewUserMeme, SingleUploadTag } from '@api/v2/ugc/types';
import { CommonTags } from '@api/v3/ugc/types';
import { uploadImageToCloudinary } from '@api';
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
  const queryClient = useQueryClient();
  const menuSheetRef = useRef<BottomMenuSheetRef>(null);
  const errorSheetRef = useRef<BottomSheetRef>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadModalVisible, setUploadModalVisible] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const scrollRef = useRef<ScrollView>(null);
  const preventBackRef = useRef<boolean>(false);
  const { getMemeFromGallery } = useUploadMemesFromGallery();
  const { data: userAppConfig } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });

  const { mutateAsync } = useUploadMemeMutation({
    onSuccess: () => {
      setUploadModalVisible(false);
      setTimeout(() => {
        setIsLoading(false);

        if (userAppConfig && !userAppConfig.firstTimeUgcModerationShown) {
          navigation.replace('UGC', { screen: 'Moderation' });
          return;
        }
        const routes = navigation.getState().routes.map((route) => route.name);
        if (routes.includes('MemeProfile')) {
          navigation.goBack();
        } else {
          navigation.replace('MemeProfile', { canGoBack: false });
        }
      }, 1000);
    },
  });

  const { data: tagsData } = useFetchAllUgcTags();
  const { data: memeTaaggingData } = useMemeTaggingData();
  const { data: ugcPermissions } = useFetchUgcProfile({
    select: (data) => data.ugcUser.permissions,
  });
  console.log(userAppConfig && userAppConfig.firstTimeUgcModerationShown);

  useEffect(() => {
    setTimeout(() => {
      scrollRef.current?.flashScrollIndicators();
    }, 1500);
  }, []);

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

  const onAddPress = async (action?: 'add' | 'update') => {
    const maxFiles =
      action === 'update'
        ? 4
        : 4 - (memeTaaggingData ? memeTaaggingData.ugcMemes.size : 0);

    const images = await getMemeFromGallery({
      maxFiles,
      canUploadVideo: ugcPermissions?.uploads.video,
    });

    const mapCopy = new Map(memeTaaggingData?.ugcMemes);
    if (action === 'update') {
      mapCopy.delete(memeTaaggingData?.currentMeme.identifier as number);
    }

    // Find the maximum key in the map
    const maxKey = Math.max(...Array.from(mapCopy.keys()), -1);

    images?.forEach((image, index) => {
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
  const onPressUpload = useCallback(async () => {
    setUploadModalVisible(true);
    const startTime = performance.now();
    setIsLoading(true);
    if (!memeTaaggingData) return;
    const ugcMemes = Array.from(memeTaaggingData.ugcMemes.values());
    try {
      const user_memes: NewUserMeme[] = await Promise.all(
        ugcMemes.map(async (meme, index) => {
          const tags: SingleUploadTag[] = [];
          const movies: { external_id: number }[] = [];
          const artists: { external_id: number }[] = [];
          const tvShows: { external_id: number }[] = [];
          const publishSources: number[] = [];
          meme.publishSources.forEach((source) =>
            publishSources.push(source.id)
          );

          meme.miscTags.forEach((tag) =>
            tags.push({ id: tag.id, name: tag.name, type: tag.type })
          );
          meme.languages.forEach((tag) =>
            tags.push({ id: tag.id, name: tag.name, type: tag.type })
          );

          meme.categories.forEach((category) => {
            tags.push({
              id: category.id,
              name: category.name,
              type: category.type,
            });
            category.groups.forEach((seed) => {
              switch (seed.typeMeta) {
                case 'artist':
                  artists.push({ external_id: seed.id });
                  break;
                case 'movies':
                  movies.push({ external_id: seed.id });
                  break;
                case 'tv_shows':
                  tvShows.push({ external_id: seed.id });
                  break;
                default:
                  tags.push({
                    id: seed.id,
                    name: seed.name,
                    type: seed.type,
                  });
              }
            });
          });

          const data = await uploadImageToCloudinary({
            type: 'USER_MEME',
            filePath: meme.local.path,
          });
          const cloudinaryUrl = data?.url || '';
          const mediaType = cloudinaryUrl.endsWith('.mp4') ? 'video' : 'image';

          setUploadProgress(((index + 1) / ugcMemes.length) * 100);
          const ugcMeme: NewUserMeme = {
            external_tags: {
              artists,
              movies,
              tv_shows: tvShows,
            },
            publish_sources: publishSources,
            tags,
            type: mediaType,
            url: cloudinaryUrl,
            cloudinary_public_id: data?.publicId,
          };
          return ugcMeme;
        })
      );
      await mutateAsync({ payload: { user_memes } });

      AnalyticsManager.logEvent({
        eventType: EventEnum.UGCMemeTagScreen,
        eventName: 'Publish Your memes',
        properties: {
          tags: user_memes.map((meme) =>
            meme.tags.map((tag) => ({ id: tag.id, name: tag.name }))
          ),
        },
      });
    } catch (error) {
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
  }, [memeTaaggingData, mutateAsync]);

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
        <View style={[styles.wrapper, wrapperStyles]}>
          <Header />
          <ScrollView
            ref={scrollRef}
            showsVerticalScrollIndicator
            bounces={false}
            contentContainerStyle={{ paddingBottom: 30 }}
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
          <ExtraMemes onAddPress={() => onAddPress()} />
          <Footer isLoading={isLoading} onPressUpload={onPressUpload} />
        </View>
      </ScreenFrame>
      <BottomMenuSheet ref={menuSheetRef}>
        <MenuSheetContent
          onPressRemovePhoto={onPressRemoveLastMeme}
          onPressUpdatePhoto={onPressUpdatePhoto}
        />
      </BottomMenuSheet>
      <BottomSheet ref={errorSheetRef}>
        <MemeFailBottomSheet
          onPressRetry={() => {
            errorSheetRef.current?.dismiss();
            onPressUpload();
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
