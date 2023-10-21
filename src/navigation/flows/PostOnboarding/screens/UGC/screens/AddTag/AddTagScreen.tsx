import { useRef, useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { randomUUID } from 'expo-crypto';
import { colors, dimensions } from '@foundation';
import * as FileSystem from 'expo-file-system';

import {
  BackWithShaftIcon,
  BottomMenuSheet,
  BottomMenuSheetRef,
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  Chip,
  Divider,
  OutlinedText,
  ScreenFrame,
  Show,
  StyledText,
  TopNavIconButton,
} from '@components';
import {
  AddTagSection,
  ExtraMemes,
  Footer,
  MemeFailBottomSheet,
  MenuSheetContent,
  TopMeme,
} from './components';

import { styles } from './styles';
import type { Props, SingleMeme } from './types';
import {
  useFetchMemeOfficerData,
  useFetchUgcMemes,
  useFetchUgcTags,
  useUploadMemeMutation,
} from '@hooks';
import { ScrollView } from 'react-native-gesture-handler';
import { useSelectedMemes } from './hooks';
import type { State, InitialState } from './hooks';
import ImageCropPicker from 'react-native-image-crop-picker';
import { uploadImageToCloudinary } from '@api';
import { AnalyticsManager, EventEnum } from '@managers';

const AddTag = ({ navigation, route }: Props) => {
  const { data: tags } = useFetchUgcTags({
    select: (data) =>
      data.filter((section) => section.sectionType === 'SELECTABLE'),
  });
  const { refetch } = useFetchUgcMemes();

  const { data: user } = useFetchMemeOfficerData({});

  const [isLoading, setIsLoading] = useState(false);

  const { top } = useSafeAreaInsets();
  const { mutateAsync } = useUploadMemeMutation({
    onSuccess: () => {
      refetch();
      const routes = navigation.getState().routes.map((route) => route.name);
      if (routes.includes('MemeProfile')) {
        navigation.goBack();
      } else {
        navigation.replace('MemeProfile', { canGoBack: false });
      }
      emptyMemeQueue();
    },
  });
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };
  const initialState = {
    images: route.params.images?.map((image) => {
      return {
        local: image,
        uuid: randomUUID(),
      };
    }),
    searchTags: route.params.searchTags ?? [],
    tags: tags,
  } as InitialState;

  const {
    currentMeme,
    selectedPhotos,
    setCurrentMeme,
    toggleIsSelected,
    isDataPublishable,
    removeSearchTag,
    // addSearchTag,
    addMeme,
    removeMeme,
    getMemeData,
    emptyMemeQueue,
  } = useSelectedMemes(initialState);

  const menuSheetRef = useRef<BottomMenuSheetRef>(null);
  const errorSheetRef = useRef<BottomSheetRef>(null);
  const canPublish = isDataPublishable() && !isLoading;

  const filteredMemes = selectedPhotos.filter(
    (meme) => meme.uuid === currentMeme.uuid
  );

  const onAddPress = async (maxFiles: number) => {
    const memes = await ImageCropPicker.openPicker({
      mediaType: user?.ugcUser.permissions.uploads.video ? 'any' : 'photo',
      compressImageQuality: 1,
      includeBase64: true,
      multiple: true,
      maxFiles,
      minFiles: 1,
    });
    const data = await Promise.all(
      memes.map(async (meme) => {
        const base64 = await FileSystem.readAsStringAsync(meme.path, {
          encoding: 'base64',
        });
        return {
          local: { data: base64, mime: meme.mime, path: meme.path },
          isValid: false,
          tags,
          searchTags: route.params.searchTags ?? [],
          status: 'success',
          uuid: randomUUID(),
        } as State;
      })
    );
    addMeme(data.slice(0, maxFiles));
  };

  const navigateToSearchScreen = () => {
    // navigation.navigate('SearchTag', {
    //   tags: currentMeme.searchTags,
    //   onAddCallback: (tags) => {
    //     addSearchTag(currentMeme.uuid, tags);
    //   },
    // });
    navigation.navigate('CategoryTags', { imageUri: currentMeme.local.path });
  };
  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const onPressUpdatePhoto = () => {
    menuSheetRef.current?.dismiss();
    const currentUuid = currentMeme.uuid;

    AnalyticsManager.logEvent({
      eventType: EventEnum.UGCMemeTagScreen,
      eventName: 'Update this meme Button',
    });
    onAddPress(4 - selectedPhotos.length + 1).then(() => {
      removeMeme(currentUuid);
    });
  };

  const onPressRemovePhoto = () => {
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

  const crossButtonPress = () => {
    if (selectedPhotos.length > 1) {
      removeMeme(currentMeme.uuid);
    } else {
      menuSheetRef.current?.present();
    }
    AnalyticsManager.logEvent({
      eventType: EventEnum.UGCMemeTagScreen,
      eventName: 'Meme Cross Button',
    });
  };

  const onPressUpload = async () => {
    setIsLoading(true);

    const memeData = getMemeData();
    const user_memes: SingleMeme[] = [];
    let errorEncountered = false;

    try {
      for (let i = 0; i < memeData.length; i++) {
        const localMeme = memeData[i];

        const data = await uploadImageToCloudinary({
          type: 'USER_MEME',
          base64: `data:${
            localMeme.url.mime.startsWith('image') ? 'image/png' : 'video/mp4'
          };base64,${localMeme.url.data}`,
          filePath: localMeme.url.path,
        });

        const user_meme = {
          tags: localMeme.tags,
          type: localMeme.type,
          url: data?.url,
          cloudinary_public_id: data?.publicId,
        };

        user_memes.push(user_meme);

        // Call handleSuccess for the successful items before encountering an error
        if (!errorEncountered && i != memeData.length - 1) {
          // Handle success and increase percentage
        }
      }
    } catch (error) {
      // Error encountered, set the flag to true
      errorEncountered = true;
      AnalyticsManager.logEvent({
        eventType: EventEnum.UGCUploadErrorPopup,
        eventName: 'Error popup appeared',
      });
      // Open the bottom sheet or perform error handling
      errorSheetRef.current?.present();
    }

    setIsLoading(false);
    await mutateAsync({ payload: { user_memes } });

    AnalyticsManager.logEvent({
      eventType: EventEnum.UGCMemeTagScreen,
      eventName: 'Publish Your memes',
      properties: {
        tags: user_memes.flatMap((meme) =>
          meme.tags.map((tag) => ({ id: tag.id, name: tag.name }))
        ),
      },
    });
  };

  const currentIndex = selectedPhotos.findIndex(
    (item) => item.uuid === currentMeme.uuid
  );

  const onImagePress = () => {
    const meme = {
      bookmark: true,
      id: 0,
      shareUrl: currentMeme.local.path,
      type:
        currentMeme.local.mime.slice(0, 5) === 'image'
          ? 'image'
          : ('video' as 'image' | 'video'),
      url: currentMeme.local.path,
      ugcMemeId: 0,
      screen: 'UGC meme tag Screen',
    };

    navigation.navigate('Shared', {
      screen: 'SingleMeme',
      params: {
        meme: meme,
      },
    });
  };

  const renderSelectableTags = filteredMemes.map((item) =>
    item.tags.map((tag, index) => {
      const seeds = tag.seeds.map((seed) => {
        return (
          <Chip
            key={seed.id}
            isSelected={seed.isSelected}
            label={seed.name}
            onPress={() =>
              toggleIsSelected(seed.id, item.uuid, tag.selectMax === 1)
            }
          />
        );
      });
      return (
        <View key={index} style={{ gap: 12, marginBottom: 20 }}>
          <StyledText variant="h4">{tag.header}</StyledText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            {seeds}
          </View>
          <Show when={index !== currentMeme.tags.length - 1}>
            <View style={{ paddingTop: 8 }}>
              <Divider />
            </View>
          </Show>
        </View>
      );
    })
  );

  return (
    <BottomSheetProvider>
      <ScreenFrame colors={[colors.white, colors.white]}>
        <View style={[styles.wrapper, wrapperStyles]}>
          <View style={styles.header}>
            <TopNavIconButton
              icon={
                <BackWithShaftIcon
                  color={colors.steelBlue}
                  size={dimensions[4]}
                />
              }
              onPress={navigateToPrevScreen}
            />
            <OutlinedText variant="h2-pro">Tag the memes</OutlinedText>
          </View>
          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={{ marginBottom: dimensions[4] }} />
            <TopMeme
              currentIndex={currentIndex}
              currentMeme={currentMeme}
              totalMemes={selectedPhotos.length}
              onImagePress={onImagePress}
              onPressRemove={crossButtonPress}
            />
            <AddTagSection
              navigateToSearchScreen={navigateToSearchScreen}
              removeTag={(tag) => removeSearchTag(currentMeme.uuid, tag)}
              tags={currentMeme.searchTags}
            />
            {currentMeme.searchTags.length > 0 ? renderSelectableTags : null}
          </ScrollView>
        </View>
        <ExtraMemes
          currentKey={currentMeme.uuid}
          data={selectedPhotos}
          setCurrentMeme={setCurrentMeme}
          onAddPress={() => onAddPress(4 - selectedPhotos.length)}
        />
        <Footer
          canPublish={canPublish}
          isLoading={isLoading}
          onPressUpload={onPressUpload}
        />

        <BottomMenuSheet ref={menuSheetRef}>
          <MenuSheetContent
            onPressRemovePhoto={onPressRemovePhoto}
            onPressUpdatePhoto={onPressUpdatePhoto}
          />
        </BottomMenuSheet>
        <BottomSheet ref={errorSheetRef} snapPoints={['100%']}>
          <MemeFailBottomSheet onPressRetry={onPressUpload} />
        </BottomSheet>
      </ScreenFrame>
    </BottomSheetProvider>
  );
};

export default AddTag;
