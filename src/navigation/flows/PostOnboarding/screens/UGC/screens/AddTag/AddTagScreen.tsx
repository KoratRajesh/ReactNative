import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { randomUUID } from 'expo-crypto';
import { colors, dimensions } from '@foundation';
import * as FileSystem from 'expo-file-system';

import {
  BackWithShaftIcon,
  BottomMenuSheet,
  BottomMenuSheetRef,
  BottomSheetProvider,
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
  MenuSheetContent,
  TopMeme,
} from './components';

import { styles } from './styles';
import type { Props } from './types';
import {
  useFetchUgcTags,
  useModalDisclosure,
  useUploadMemeMutation,
} from '@hooks';
import { ScrollView } from 'react-native-gesture-handler';
import { useSelectedMemes } from './hooks';
import type { State, InitialState } from './hooks';
import ImageCropPicker from 'react-native-image-crop-picker';
import { useRef, useState } from 'react';
import { uploadImageToCloudinary } from '@api';
import { ImageListModal } from '@navigation/flows/PostOnboarding/components';

const AddTag = ({ navigation, route }: Props) => {
  const { data: tags } = useFetchUgcTags({
    select: (data) =>
      data.filter((section) => section.sectionType === 'SELECTABLE'),
  });
  const [isLoading, setIsLoading] = useState(false);

  const { top } = useSafeAreaInsets();
  const { mutateAsync } = useUploadMemeMutation({
    onSuccess: () => navigation.navigate('MemeProfile'),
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
  const canPublish = isDataPublishable() && !isLoading;

  const filteredMemes = selectedPhotos.filter(
    (meme) => meme.uuid === currentMeme.uuid
  );

  const { closeModal, isModalOpen, openModal, initialVisibleIndex } =
    useModalDisclosure();

  const onAddPress = async (maxFiles: number) => {
    const memes = await ImageCropPicker.openPicker({
      mediaType: 'any',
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
    addMeme(data);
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
  };

  const crossButtonPress = () => {
    if (selectedPhotos.length > 1) {
      removeMeme(currentMeme.uuid);
    } else {
      menuSheetRef.current?.present();
    }
  };

  const onPressUpload = async () => {
    setIsLoading(true);
    const memeData = getMemeData();
    const user_memes = await Promise.all(
      memeData.map(async (meme) => {
        const url = await uploadImageToCloudinary({
          type: 'USER_PIC',
          base64: `data:${
            meme.url.mime.startsWith('image') ? 'image/png' : 'video/mp4'
          };base64,${meme.url.data}`,
        });
        return {
          tags: meme.tags,
          type: meme.type,
          url,
        };
      })
    );
    await mutateAsync({ payload: { user_memes } });
    setIsLoading(false);
  };

  const currentIndex = selectedPhotos.findIndex(
    (item) => item.uuid === currentMeme.uuid
  );
  const imageList = getMemeData()[currentIndex].url.path;
  const showModal = () => openModal(currentIndex);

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
              onImagePress={showModal}
              onPressRemove={crossButtonPress}
            />
            <AddTagSection
              navigateToSearchScreen={navigateToSearchScreen}
              removeTag={(tag) => removeSearchTag(currentMeme.uuid, tag)}
              tags={currentMeme.searchTags}
            />
            {renderSelectableTags}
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
        <ImageListModal
          imageList={[imageList]}
          isVisible={isModalOpen}
          title=""
          type={currentMeme.local.mime}
          visibleTileIndex={initialVisibleIndex}
          onClose={closeModal}
        />
      </ScreenFrame>
    </BottomSheetProvider>
  );
};

export default AddTag;
