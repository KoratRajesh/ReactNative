import * as MediaLibrary from 'expo-media-library';
import * as Haptics from 'expo-haptics';

import { ANIMATION_CONFIGS, BottomSheetModal } from '@gorhom/bottom-sheet';
import {
  ActivityIndicator,
  Dimensions,
  Linking,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import {
  ArrowIcon,
  BottomSheetRef,
  RefreshIcon,
  Show,
  StyledText,
} from '@components';
import React, {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { StorageKeys, asyncStorage } from '@storage';
import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  gridSystem,
} from '@foundation';

import FastImage from '@d11/react-native-fast-image';
import { FlatList } from 'react-native-gesture-handler';
import { GalleryMediaItem } from '@hooks';
import { Image } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';
import { ReduceMotion } from 'react-native-reanimated';
import { convertBase100ToHex } from '@utils';
import { useNavigation } from '@react-navigation/native';

const WINDOW_WIDTH = Dimensions.get('screen').width;
type Props = {
  data: GalleryMediaItem[];
  maxLimit: number;
  selectedItems: GalleryMediaItem[];
  isFetchingNextPage: boolean;
  fetchMoreItems: () => void;
  onSelectItem: (item: GalleryMediaItem) => void;
  setAlbum: React.Dispatch<React.SetStateAction<string>>;
  currentSelectedItem?: GalleryMediaItem & {
    croppedUri?: string;
    scale?: number;
  };
  // eslint-disable-next-line react/boolean-prop-naming
  preSelectedPhotos?: boolean;
  isAIPhotopicker?: boolean;
  onChangeReferencePress?: () => void;
  // eslint-disable-next-line react/boolean-prop-naming
  freestyleCrop?: boolean;
  handleSavePress: () => void;
  children?: React.ReactNode;
  isShowRadioSelection?: boolean;
  isViewOnce?: boolean;
};

interface ComponentProps {
  item: GalleryMediaItem;
  onSelect: () => void;
  isSelected: boolean;
  selectedIndex: number;
  currentlySelected: boolean;
  selectedItemsId?: string[];
  freestyleCrop?: boolean;
  isShowRadioSelection?: boolean;
  isDisabled?: boolean;
}

const width = Dimensions.get('screen').width / 4;

const Component = memo<ComponentProps>(
  ({
    item,
    onSelect,
    isSelected,
    selectedIndex,
    currentlySelected,
    freestyleCrop,
    isShowRadioSelection,
    isDisabled,
  }) => {
    return (
      <Pressable
        style={
          {
            // borderWidth: isSelected ? 1.6 : 0,
            // borderColor: isSelected ? colors.background.tidalGreen : colors.common.black,
          }
        }
        onPress={() => {
          if (isDisabled) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            return;
          }
          onSelect();
        }}
      >
        <Image
          resizeMode={FastImage.resizeMode.cover}
          source={{ uri: item.uri }}
          style={{
            width: width,
            height: width,
          }}
        />

        <View
          style={{
            flex: 1,
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: 0,
            right: 0,
            backgroundColor: isDisabled
              ? colors.common.black + convertBase100ToHex(50)
              : isSelected
              ? colors.common.black + convertBase100ToHex(50)
              : colors.common.transparent,
          }}
        >
          <View
            style={{
              backgroundColor: !isSelected
                ? colors.common.black
                : colors.background.tidalGreen,
              width: !isSelected ? 0.4 : 2,
              height: Dimensions.get('screen').width / 4,
              position: 'absolute',
              left: 0,
              top: 0,
              bottom: 0,
            }}
          />
          <View
            style={{
              backgroundColor: !currentlySelected
                ? colors.common.black
                : colors.background.tidalGreen,
              width: !currentlySelected ? 0.4 : 2,
              height: '100%',
              position: 'absolute',
              right: 0,
              top: 0,
              bottom: 0,
            }}
          />
          <View
            style={{
              backgroundColor: !isSelected
                ? colors.common.black
                : colors.background.tidalGreen,
              height: !isSelected ? 0.4 : 2,
              width: '100%',
              position: 'absolute',
              top: 0,
            }}
          />
          <View
            style={{
              backgroundColor: !isSelected
                ? colors.common.black
                : colors.background.tidalGreen,
              height: !isSelected ? 0.4 : 2,
              width: '100%',
              position: 'absolute',
              bottom: 0,
            }}
          />
        </View>

        {!isDisabled &&
          (!freestyleCrop ||
            (isShowRadioSelection && (
              <Show
                when={!isSelected}
                fallback={
                  <View
                    style={{
                      backgroundColor: colors.background.tidalGreen,
                      borderRadius: borderRadii.full,
                      position: 'absolute',
                      top: 4,
                      right: 4,
                      height: 20,
                      width: 20,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <StyledText
                      style={{ color: colors.primary.yaleBlue }}
                      variant="b2-m"
                    >
                      {selectedIndex + 1}
                    </StyledText>
                  </View>
                }
              >
                <View
                  style={{
                    position: 'absolute',
                    top: 4,
                    right: 4,
                    height: 20,
                    width: 20,
                    borderRadius: 9999,
                    borderWidth: 2,
                    borderColor: colors.common.white,
                  }}
                />
              </Show>
            )))}
      </Pressable>
    );
  }
);

type NavProps = NativeStackScreenProps<PostOnboardingFlowStackParamList>;
type NavigationProp = NavProps['navigation'];

const COLOR = '#0D476E';

const MediaBottomSheet = ({
  data,
  fetchMoreItems,
  maxLimit,
  setAlbum,
  selectedItems,
  currentSelectedItem,
  isFetchingNextPage,
  preSelectedPhotos = false,
  isAIPhotopicker = false,
  onSelectItem,
  onChangeReferencePress,
  freestyleCrop,
  handleSavePress,
  children,
  isShowRadioSelection,
  isViewOnce = false,
}: Props) => {
  const bottomSheetIndex = useRef(0);
  const navigation = useNavigation<NavigationProp>();
  const bottomSheetModalRef = useRef<BottomSheetRef>(null);
  const snapPoints = useMemo(() => {
    if (freestyleCrop) {
      return [Dimensions.get('screen').height - 116];
    }
    const originalWidth = gridSystem.nestedGrid.getWidthByColumns(6) - 20;
    const originalHeight = (originalWidth * 4) / 3;
    const scale = (originalHeight + 32) / originalHeight;
    const finalHeight = originalHeight * scale;
    return [
      Dimensions.get('screen').height - finalHeight - 116,
      Dimensions.get('screen').height - 156,
    ];
  }, [freestyleCrop]);

  const [hasLimitedGalleryAccess, setHasLimitedGalleryAccess] = useState(false);
  useEffect(() => {
    MediaLibrary.getPermissionsAsync(false, ['photo']).then((res) => {
      setHasLimitedGalleryAccess(res.accessPrivileges === 'limited');
    });
  }, []);

  const [albumName, setAlbumName] = useState('Recents');
  const [referenceImage, setReferenceImage] = useState('');
  useEffect(() => {
    bottomSheetModalRef.current?.present();
  }, []);
  /*const renderItem = useCallback(
    ({ item }: { item: GalleryMediaItem }) => (
      <Component
        key={item.id}
        currentlySelected={currentSelectedItem?.id === item.id}
        freestyleCrop={freestyleCrop}
        isSelected={selectedItems.filter((i) => i.id === item.id).length > 0}
        item={item}
        selectedIndex={selectedItems.map((i) => i.id).indexOf(item.id)}
        onSelect={() => {
          if (bottomSheetIndex.current === 1) {
            bottomSheetModalRef.current?.snapToIndex(0);
            bottomSheetIndex.current = 0;
          }
          // console.log(item.uri, referenceImage, 'item.uri, referenceImage');
          // AiPhotoPickerModule.compareSinglePhoto(item.uri, referenceImage).then(
          //   (res) => {
          //     console.log(res, 'res');
          //     Alert.alert(
          //       'Score:' + res.score,
          //       '\nPhoto Time:\n' +
          //         new Date(Number(res.photoTimestamp)).toLocaleString(),
          //       [],
          //       {
          //         cancelable: true,
          //       }
          //     );
          //   }
          // );
          onSelectItem(item);
        }}
      />
    ),
    [currentSelectedItem?.id, freestyleCrop, onSelectItem, selectedItems]
  );*/
  const renderItem = useCallback(
    ({ item }: { item: GalleryMediaItem }) => {
      const isSelected =
        selectedItems.filter((i) => i.id === item.id).length > 0;
      const isDisabled = isViewOnce && selectedItems.length > 0 && !isSelected;

      return (
        <Component
          key={item.id}
          currentlySelected={currentSelectedItem?.id === item.id}
          freestyleCrop={freestyleCrop}
          isDisabled={isDisabled}
          isSelected={isSelected}
          isShowRadioSelection={isShowRadioSelection}
          item={item}
          selectedIndex={selectedItems.map((i) => i.id).indexOf(item.id)}
          onSelect={() => {
            if (bottomSheetIndex.current === 1) {
              bottomSheetModalRef.current?.snapToIndex(0);
              bottomSheetIndex.current = 0;
            }
            onSelectItem(item);
          }}
        />
      );
    },
    [
      currentSelectedItem?.id,
      freestyleCrop,
      onSelectItem,
      selectedItems,
      isShowRadioSelection,
      isViewOnce,
    ]
  );

  useEffect(() => {
    if (selectedItems?.length === 1 && freestyleCrop && maxLimit === 1) {
      handleSavePress();
    }
  }, [freestyleCrop, handleSavePress, maxLimit, selectedItems?.length]);
  const getItemLayout = useCallback((data: unknown, index: number) => {
    return {
      length: width,
      offset: width * index,
      index,
    };
  }, []);

  useEffect(() => {
    asyncStorage.getItem(StorageKeys.CachedReferenceImagePath).then((res) => {
      setReferenceImage(res ?? '');
    });
  }, []);

  return (
    <BottomSheetModal
      ref={bottomSheetModalRef}
      enableDismissOnClose={false}
      enableHandlePanningGesture={false}
      enablePanDownToClose={false}
      handleComponent={null}
      handleHeight={0}
      index={bottomSheetIndex.current}
      snapPoints={snapPoints}
      animationConfigs={{
        ...ANIMATION_CONFIGS,
        reduceMotion: ReduceMotion.Never,
      }}
      backgroundStyle={{
        backgroundColor: colors.common.black,
      }}
      onChange={(index) => {
        bottomSheetIndex.current = index;
      }}
    >
      <View style={styles.contentContainer}>
        <View style={styles.topContainer}>
          {isAIPhotopicker ? (
            <Pressable onPress={onChangeReferencePress}>
              <FastImage
                source={{
                  uri: referenceImage.includes('file://')
                    ? referenceImage
                    : 'file://' + referenceImage,
                }}
                style={{
                  height: 24,
                  width: 24,
                  borderRadius: borderRadii.full,
                  borderWidth: 1.2,
                  borderColor: colors.divider.dividerBlueDiv,
                }}
              />
              <View
                style={{
                  position: 'absolute',
                  borderRadius: borderRadii.full,
                  left: 5,
                  bottom: -6,
                  backgroundColor: colors.common.white,
                  padding: 2,
                }}
              >
                <RefreshIcon color={colors.primary.yaleBlue} size={10} />
              </View>
            </Pressable>
          ) : null}
          {preSelectedPhotos || isAIPhotopicker ? (
            <View />
          ) : (
            <Pressable
              style={{
                flexDirection: 'row',
                gap: 0,
                flex: 1,
              }}
              onPress={() => {
                navigation.navigate('AlbumPicker', {
                  onSelectAlbum: (albumId, name) => {
                    setAlbum(albumId);
                    setAlbumName(name);
                  },
                });
              }}
            >
              <StyledText
                numberOfLines={1}
                style={{
                  color: colors.common.white,
                }}
              >
                {albumName}
              </StyledText>
              <View
                style={{
                  transform: [{ rotate: '90deg' }],
                }}
              >
                <ArrowIcon color={colors.common.white} size={12} />
              </View>
            </Pressable>
          )}
          {!freestyleCrop && (
            <View
              style={{
                flexDirection: 'row',
                gap: 8,
              }}
            >
              <StyledText
                style={{
                  color: colors.common.white,
                }}
              >
                {selectedItems.length} of {maxLimit}
              </StyledText>
              <FastImage
                source={require('@images/photo-picker/photo-picker-icon.webp')}
                style={{
                  height: 16,
                  width: 16,
                }}
              />
            </View>
          )}
        </View>
        <View style={styles.slider} />
        <View
          style={{
            flex: 1,
            width: '100%',
          }}
        >
          <Show fallback={<View />} when={data.length > 0}>
            <FlatList
              removeClippedSubviews
              bounces={false}
              data={data}
              disableVirtualization={false}
              getItemLayout={getItemLayout}
              initialNumToRender={100}
              keyExtractor={(item) => item.id + item.uri}
              legacyImplementation={false}
              maxToRenderPerBatch={100}
              numColumns={4}
              renderItem={renderItem}
              showsVerticalScrollIndicator={false}
              updateCellsBatchingPeriod={100}
              ListFooterComponent={
                isFetchingNextPage ? (
                  <View
                    style={{
                      width: WINDOW_WIDTH,
                      height: bottomSheetIndex.current == 0 ? 500 : 150,
                      alignItems: 'center',
                      justifyContent:
                        bottomSheetIndex.current == 0 ? 'flex-start' : 'center',
                    }}
                  >
                    <ActivityIndicator
                      color={colors.common.white}
                      size="large"
                    />
                  </View>
                ) : (
                  <Show
                    when={hasLimitedGalleryAccess}
                    fallback={
                      <View
                        style={{
                          height: bottomSheetIndex.current == 0 ? 500 : 150,
                        }}
                      />
                    }
                  >
                    <View
                      style={[
                        styles.limitedAccessContainer,
                        bottomSheetIndex.current == 0
                          ? { height: 550, justifyContent: 'flex-start' }
                          : {},
                      ]}
                    >
                      <StyledText
                        variant="h4"
                        style={{
                          color: colors.typography.onyx,
                        }}
                      >
                        Allow full access to see all the photos
                      </StyledText>
                      <Pressable
                        style={styles.allowAccessButton}
                        onPress={() => {
                          Linking.openSettings();
                        }}
                      >
                        <StyledText
                          style={{
                            color: colors.background.tidalGreen,
                          }}
                        >
                          Allow access
                        </StyledText>
                      </Pressable>
                    </View>
                  </Show>
                )
              }
              contentContainerStyle={{
                backgroundColor: colors.common.black,
              }}
              maintainVisibleContentPosition={{
                minIndexForVisible: 0,
              }}
              onEndReached={fetchMoreItems}
              onEndReachedThreshold={0.5}
            />
          </Show>
        </View>
        {children}
      </View>
    </BottomSheetModal>
  );
};

const styles = StyleSheet.create({
  // container: {
  //   flex: 1,
  //   justifyContent: 'center',
  //   padding: 16,
  // },
  allowAccessButton: {
    alignItems: 'center',
    backgroundColor: colors.typography.vampireBlack,
    borderColor: colors.typography.onyx,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.normal,
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'center',
    padding: dimensions[3],
  },
  contentContainer: {
    alignItems: 'center',
    borderTopLeftRadius: 16,

    borderTopRightRadius: 16,
    flex: 1,
  },
  limitedAccessContainer: {
    alignItems: 'center',
    gap: dimensions[3],
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: dimensions[5],
  },
  slider: {
    backgroundColor: colors.background.tidalGreen + convertBase100ToHex(40),
    borderRadius: 14,
    height: 4,
    left: Dimensions.get('screen').width / 2 - 16,
    position: 'absolute',
    top: 8,
    width: 32,
  },
  topContainer: {
    backgroundColor: COLOR,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    flexDirection: 'row',
    gap: 20,
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 16,
    width: '100%',
  },
});

export default MediaBottomSheet;
