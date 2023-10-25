import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, dimensions } from '@foundation';
import {
  BottomMenuSheet,
  BottomMenuSheetRef,
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  Divider,
  ScreenFrame,
} from '@components';
import { QueryKeyGenerator, getMemeFromGallery } from '@utils';
import { useQueryClient } from '@providers';

import { Props } from './types';

import styles from './styles';
import { View } from 'react-native';
import {
  CategoryTags,
  ExtraMemes,
  Footer,
  Header,
  MemeFailBottomSheet,
  MenuSheetContent,
  SelectableTags,
  TopMeme,
} from './components';
import { ScrollView } from 'react-native-gesture-handler';
import { setInitialMemeData } from './utils';
import {
  useFetchAllUgcTags,
  type MemeTaggingData,
  TagMemeItemData,
  useMemeTaggingData,
  useFetchMemeOfficerData,
} from '@hooks';
import { CommonTags } from '@api/v3/ugc/types';
import { AnalyticsManager, EventEnum } from '@managers';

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
  const { data: tagsData } = useFetchAllUgcTags();
  const { data: memeTaaggingData } = useMemeTaggingData();
  const { data: ugcPermissions } = useFetchMemeOfficerData({
    select: (data) => data.ugcUser.permissions,
  });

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

  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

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
        console.log('index was yeah', currentIndex);
        // If the removed item was the first one, set `currentMeme` to the next item
        newCurrentMeme = mapCopy.get(keysArray[1]);
      } else if (currentIndex > 0) {
        console.log('index was yeah oops', currentIndex);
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

    images.forEach((image, index) => {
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
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
    }, 500);
  }, []);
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

  useEffect(() => {
    setInitialTaggingData();
  }, [setInitialTaggingData]);

  return (
    <BottomSheetProvider>
      <ScreenFrame colors={[colors.white, colors.white]}>
        <View style={[styles.wrapper, wrapperStyles]}>
          <Header />
          <ScrollView bounces={false} showsVerticalScrollIndicator={false}>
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
      <BottomSheet ref={errorSheetRef} snapPoints={['100%']}>
        <MemeFailBottomSheet onPressRetry={() => console.log('on retry')} />
      </BottomSheet>
    </BottomSheetProvider>
  );
};

export default MemeTaggingScreen;
