import { forwardRef, useEffect, useImperativeHandle, useState } from 'react';
import { Image, Pressable, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image as CropPickerImage } from 'react-native-image-crop-picker';

import {
  Button,
  ButtonProps,
  Carousel,
  CrossIcon,
  InfoIcon,
  Show,
  StyledText,
  WavyBottomSheet,
  WavyDivider,
} from '@components';
import AddImageTile from '../../AddImageTile';

import { useSelectedGalleryPhotos } from '../../../hooks';

import { uploadImageToCloudinary } from '@api';
import { getProfilePicFromGallery, Logger } from '@utils';

import styles from './styles';
import { borderWidths, colors, dimensions } from '@foundation';

import type { BottomSheetMenuProps, Props } from './types';
import type { FormFieldRef } from '../types';
import { useIsFocused } from '@react-navigation/native';

const GalleryField = forwardRef<FormFieldRef<'GALLERY'>, Props>(
  (
    {
      defaultValue = [],
      isFirstField = false,
      isInitiallyFocused = false,
      bottomSheetContent,
      bottomSheetHeader,
      onSubmit,
    },
    ref
  ) => {
    /**
     * The idea is images uploaded before and to be added by the user will be stored in
     * component's state (`selectedPhotos`). The `selectedPhotos` is a map where the key
     * is either the image's URL or its local path and the value is an object (explained
     * below after keys).
     *
     * The key is URL if the `GalleryField` component receives images uploaded in any
     * previous session and in that case, URL is the only source for that image. The key
     * is "local path" if the user adds a new image from gallery. Note that the keys don't
     * change in the runtime (except when the image itself is deleted and hence removed
     * from map).
     *
     * The value is an object that is unique to every image and can have the following
     * values in cases mentioned alongside:
     *
     * 1. `url` if the image was saved and uploaded in previous session. This is mapped
     *    from the `defaultValue` array received as prop.
     * 2. `localPath` and `urlPromise` if the image was added by the user in current
     *    session. `localPath` is the local path of selected image and `urlPromise` is a
     *    JavaScript Promise that resolves to the Cloudinary URL of the image.
     */
    const { selectedPhotos, addPhoto, removePhoto, getSelectedPhotosArray } =
      useSelectedGalleryPhotos(defaultValue);
    const isScreenFocused = useIsFocused();

    /**
     * This is needed in case the parent components want to open the bottom sheet menu of
     * this field. Otherwise, this state has no significance since this field cannot be
     * focused.
     */
    const [isFocused, setIsFocused] = useState(isInitiallyFocused);
    const [isInvalid, setIsInvalid] = useState(false);

    useImperativeHandle(
      ref,
      () => ({
        blur: () => setIsFocused(false),
        focus: () => setIsFocused(true),
        setIsValid: (isValid) => setIsInvalid(!isValid),
        getIsValid: () => selectedPhotos.size > 0,

        // Returns the list of URLs to the images uploaded by the user.
        getValue: getSelectedPhotosArray,
      }),
      [selectedPhotos, getSelectedPhotosArray]
    );

    const { bottom } = useSafeAreaInsets();
    const bottomSheetStyle = { paddingBottom: Math.max(dimensions[9], bottom) };

    /**
     * Saves the local path of the added image as well as a JS promise containing the
     * Cloudinary URL of the image. The reason we store promise and not wait for image
     * upload to complete is that the user should not wait for image upload to see the
     * selected image on screen. This approach allows displaying the selected image
     * instantly while running the upload process in background.
     *
     * Caveat: If image upload on Cloudinary fails then the image is lost.
     *
     * TODO: Handle the above caveat.
     */
    const saveImageAndUpload = async (image: CropPickerImage) => {
      const imageUrlPromise = uploadImageToCloudinary({
        type: 'USER_PIC',
        base64: `data:${image.mime};base64,${image.data}`,
      });

      addPhoto({
        localPath: image.path,
        urlPromise: imageUrlPromise,
      });
    };
    const hasReachedImageLimit = selectedPhotos.size <= 4;
    const renderedAddImageTile =
      selectedPhotos.size < 4 ? (
        <AddImageTile onImageSelect={saveImageAndUpload} />
      ) : null;
    const renderedTiles = Array.from(selectedPhotos, ([, photoData]) => {
      const uri =
        'localPath' in photoData ? photoData.localPath : photoData.url;
      const deleteImage = () => removePhoto(photoData);

      return (
        <View key={uri} style={styles.tile}>
          <Image source={{ uri }} style={styles.tileImage} />
          <Pressable style={styles.crossIconWrapper} onPress={deleteImage}>
            <CrossIcon color={colors.white} size={dimensions[3]} />
          </Pressable>
        </View>
      );
    });
    useEffect(() => {
      if (isScreenFocused) {
        setIsFocused(true);
      }
    }, [isScreenFocused]);

    const submitImagesHandler = async () => {
      const photos = await getSelectedPhotosArray();
      if (onSubmit) {
        onSubmit(photos);
      }
    };
    const renderedErrorText = isInvalid ? <ErrorText /> : null;
    const isBottomSheetVisible =
      isFocused && (hasReachedImageLimit || !!bottomSheetContent);

    return (
      <>
        <View style={styles.wrapper}>
          <Show when={!isFirstField && isFocused}>
            <WavyDivider />
          </Show>

          <View style={styles.contentWrapper}>
            <StyledText variant="b2-m">My Photo Gallery</StyledText>
            {/**
             * widthDeviation used here is based on the assumption that the field will be
             * used inside the profile card and the card has a `normal` border width
             */}
            <Carousel
              isNested
              columnsPerTile={4}
              widthDeviation={2 * borderWidths.normal}
            >
              {renderedTiles}
              {renderedAddImageTile}
            </Carousel>
            {renderedErrorText}
          </View>
        </View>
        <WavyBottomSheet
          isVisible={isBottomSheetVisible}
          style={bottomSheetStyle}
        >
          {bottomSheetHeader}
          <View style={styles.bottomSheetContent}>
            <BottomSheetMenu
              hasZeroImages={selectedPhotos.size === 0}
              selectedPhotosSize={selectedPhotos.size}
              onImageSelect={saveImageAndUpload}
              onSubmit={submitImagesHandler}
            />
            {bottomSheetContent}
          </View>
        </WavyBottomSheet>
      </>
    );
  }
);

const BottomSheetMenu = ({
  hasZeroImages,
  onImageSelect,
  onSubmit,
  selectedPhotosSize,
}: BottomSheetMenuProps) => {
  const primaryButtonProps = {
    colorScheme: 'purple',
    variant: 'primary',
  } satisfies Omit<ButtonProps, 'label'>;
  const secondaryButtonProps = {
    colorScheme: 'white',
    variant: 'secondary',
  } satisfies Omit<ButtonProps, 'label'>;

  const photosButtonLabel = hasZeroImages
    ? 'Upload a photo'
    : 'Add more photos';
  const photosButtonProps = hasZeroImages
    ? primaryButtonProps
    : secondaryButtonProps;

  const submitButtonLabel = hasZeroImages ? 'Skip for now' : "I'm done";
  const submitButtonProps = hasZeroImages
    ? secondaryButtonProps
    : primaryButtonProps;

  const pressHandler = async () => {
    try {
      const profilePic = await getProfilePicFromGallery();

      if (onImageSelect) {
        await onImageSelect(profilePic);
      }
    } catch (error) {
      Logger.error({
        error: new Error('Failed to obtain profile pic', { cause: error }),
      });
    }
  };

  return (
    <View style={styles.bottomSheetMenu}>
      {selectedPhotosSize < 4 && (
        <Button
          label={photosButtonLabel}
          onPress={pressHandler}
          {...photosButtonProps}
        />
      )}
      <Button
        label={submitButtonLabel}
        onPress={onSubmit}
        {...submitButtonProps}
      />
    </View>
  );
};

const ErrorText = () => {
  return (
    <Animated.View
      entering={FadeIn}
      exiting={FadeOut}
      style={styles.errorWrapper}
    >
      <InfoIcon color={colors.cinnabarRed} />
      <StyledText style={styles.errorText} variant="b2-m">
        At least 1 photo should be uploaded
      </StyledText>
    </Animated.View>
  );
};

export default GalleryField;
