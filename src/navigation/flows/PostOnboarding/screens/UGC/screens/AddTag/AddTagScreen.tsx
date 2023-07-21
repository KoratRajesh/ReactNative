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
import type { Props } from './types';
import {
  useFetchMemeOfficerData,
  useFetchUgcTags,
  useUploadMemeMutation,
} from '@hooks';
import { ScrollView } from 'react-native-gesture-handler';
import { useSelectedMemes } from './hooks';
import type { State, InitialState } from './hooks';
import ImageCropPicker from 'react-native-image-crop-picker';
import { uploadImageToCloudinary } from '@api';
import { AnalyticsManager, EventEnum } from '@managers';
type SingleMeme = {
  tags: {
    type: number;
    type_meta: string;
    id: number;
    name: string;
  }[];
  type: string;
  url: string;
};

const AddTag = ({ navigation, route }: Props) => {
  const { data: tags } = useFetchUgcTags({
    select: (data) =>
      data.filter((section) => section.sectionType === 'SELECTABLE'),
  });

  const { data: user } = useFetchMemeOfficerData({});

  const [isLoading, setIsLoading] = useState(false);

  const { top } = useSafeAreaInsets();
  const { mutateAsync } = useUploadMemeMutation({
    onSuccess: () => navigation.navigate('MemeProfile', { canGoBack: false }),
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
    addSearchTag,
    addMeme,
    removeMeme,
    getMemeData,
  } = useSelectedMemes(initialState);

  const menuSheetRef = useRef<BottomMenuSheetRef>(null);
  const errorSheetRef = useRef<BottomSheetRef>(null);
  const canPublish = isDataPublishable() && !isLoading;

  const filteredMemes = selectedPhotos.filter(
    (meme) => meme.uuid === currentMeme.uuid
  );

  const onAddPress = async (maxFiles: number) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.UGCPopUp,
      eventName: 'Upload A Meme',
    });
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
    navigation.navigate('SearchTag', {
      tags: currentMeme.searchTags,
      onAddCallback: (tags) => {
        addSearchTag(currentMeme.uuid, tags);
      },
    });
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
    AnalyticsManager.logEvent({
      eventType: EventEnum.UGCMemeTagScreen,
      eventName: 'Remove this meme Button',
    });
    setTimeout(() => {
      navigateToPrevScreen();
    }, 200);
  };

  const crossButtonPress = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.UGCMemeTagScreen,
      eventName: 'Meme Cross Button',
    });
    if (selectedPhotos.length > 1) {
      removeMeme(currentMeme.uuid);
    } else {
      menuSheetRef.current?.present();
    }
  };

  const onPressUpload = async () => {
    setIsLoading(true);

    const memeData = getMemeData();
    const user_memes: SingleMeme[] = [];
    let errorEncountered = false;

    try {
      for (let i = 0; i < memeData.length; i++) {
        const localMeme = memeData[i];

        const url = await uploadImageToCloudinary({
          type: 'USER_MEME',
          base64: `data:${
            localMeme.url.mime.startsWith('image') ? 'image/png' : 'video/mp4'
          };base64,${localMeme.url.data}`,
        });

        const user_meme = {
          tags: localMeme.tags,
          type: localMeme.type,
          url,
        };

        user_memes.push(user_meme);

        // Call handleSuccess for the successful items before encountering an error
        if (!errorEncountered && i != memeData.length - 1) {
          removeMeme(localMeme.uuid);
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

    AnalyticsManager.logEvent({
      eventType: EventEnum.UGCMemeTagScreen,
      eventName: 'Publish Your memes',
      properties: {
        tags: user_memes.flatMap((meme) =>
          meme.tags.map((tag) => ({ id: tag.id, name: tag.name }))
        ),
      },
    });

    setIsLoading(false);
    await mutateAsync({ payload: { user_memes } });
  };

  const currentIndex = selectedPhotos.findIndex(
    (item) => item.uuid === currentMeme.uuid
  );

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
            <StyledText variant="h2">Tag the memes</StyledText>
          </View>
          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={{ marginBottom: dimensions[4] }} />
            <TopMeme
              currentIndex={currentIndex}
              currentMeme={currentMeme}
              totalMemes={selectedPhotos.length}
              onPressRemove={crossButtonPress}
              onImagePress={() => {
                navigation.navigate('Shared', {
                  screen: 'SingleMeme',
                  params: {
                    meme: {
                      bookmark: true,
                      id: 0,
                      shareUrl: currentMeme.local.path,
                      type:
                        currentMeme.local.mime.slice(0, 5) === 'image'
                          ? 'image'
                          : 'video',
                      url: currentMeme.local.path,
                      ugcMemeId: 0,
                    },
                  },
                });
              }}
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
