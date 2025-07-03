import { ANIMATION_CONFIGS, BottomSheetModal } from '@gorhom/bottom-sheet';
import { ArrowIcon, BottomSheetRef, Show, StyledText } from '@components';
import {
  ActivityIndicator,
  Dimensions,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { colors, gridSystem } from '@foundation';
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';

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
};

interface ComponentProps {
  item: GalleryMediaItem;
  onSelect: () => void;
  isSelected: boolean;
  selectedIndex: number;
  currentlySelected: boolean;
}

const width = Dimensions.get('screen').width / 4;

const Component = memo<ComponentProps>(
  ({ item, onSelect, isSelected, selectedIndex, currentlySelected }) => {
    return (
      <Pressable
        style={
          {
            // borderWidth: isSelected ? 1.6 : 0,
            // borderColor: isSelected ? colors.background.tidalGreen : colors.common.black,
          }
        }
        onPress={onSelect}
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
            backgroundColor: currentlySelected
              ? colors.common.black + convertBase100ToHex(40)
              : colors.common.transparent,
          }}
        >
          <View
            style={{
              backgroundColor: !currentlySelected
                ? colors.common.black
                : colors.background.tidalGreen,
              width: !currentlySelected ? 0.4 : 2,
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
              backgroundColor: !currentlySelected
                ? colors.common.black
                : colors.background.tidalGreen,
              height: !currentlySelected ? 0.4 : 2,
              width: '100%',
              position: 'absolute',
              top: 0,
            }}
          />
          <View
            style={{
              backgroundColor: !currentlySelected
                ? colors.common.black
                : colors.background.tidalGreen,
              height: !currentlySelected ? 0.4 : 2,
              width: '100%',
              position: 'absolute',
              bottom: 0,
            }}
          />
        </View>

        <Show
          when={!isSelected}
          fallback={
            <View
              style={{
                position: 'absolute',
                top: 4,
                right: 4,
                height: 20,
                width: 20,
              }}
            >
              <Image
                source={require('@images/photo-picker/media-picker-number-icon.webp')}
                style={{
                  height: 20,
                  width: 20,
                }}
              />
              <StyledText
                variant="b2-m"
                style={{
                  position: 'absolute',
                  alignSelf: 'center',
                  top: 2,
                }}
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
  onSelectItem,
}: Props) => {
  const navigation = useNavigation<NavigationProp>();
  const bottomSheetModalRef = useRef<BottomSheetRef>(null);
  const previousScrollY = useRef(0);
  const snapPoints = useMemo(
    () => [
      Dimensions.get('screen').height -
        ((gridSystem.nestedGrid.getWidthByColumns(6) - 20) * 4) / 3 -
        116,
      Dimensions.get('screen').height - 116,
    ],
    []
  );
  const [albumName, setAlbumName] = useState('Recents');

  useEffect(() => {
    bottomSheetModalRef.current?.present();
  }, []);

  const renderItem = useCallback(
    ({ item }: { item: GalleryMediaItem }) => (
      <Component
        key={item.id}
        currentlySelected={currentSelectedItem?.id === item.id}
        isSelected={selectedItems.filter((i) => i.id === item.id).length > 0}
        item={item}
        selectedIndex={selectedItems.map((i) => i.id).indexOf(item.id)}
        onSelect={() => {
          onSelectItem(item);
          bottomSheetModalRef.current?.snapToIndex(0);
        }}
      />
    ),
    [currentSelectedItem?.id, onSelectItem, selectedItems]
  );
  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const currentScrollY = event.nativeEvent.contentOffset.y;
      if (currentScrollY <= 0 && currentScrollY < previousScrollY.current) {
        bottomSheetModalRef.current?.snapToIndex(0);
      }
      previousScrollY.current = event.nativeEvent.contentOffset.y;
    },
    []
  );
  const getItemLayout = useCallback((data: unknown, index: number) => {
    return {
      length: width,
      offset: width * index,
      index,
    };
  }, []);
  return (
    <BottomSheetModal
      ref={bottomSheetModalRef}
      enableDismissOnClose={false}
      enableHandlePanningGesture={false}
      enablePanDownToClose={false}
      handleComponent={null}
      handleHeight={0}
      snapPoints={snapPoints}
      animationConfigs={{
        ...ANIMATION_CONFIGS,
        reduceMotion: ReduceMotion.Never,
      }}
      backgroundStyle={{
        backgroundColor: colors.common.black,
      }}
    >
      <View style={styles.contentContainer}>
        <View style={styles.topContainer}>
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
                      height: 150,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <ActivityIndicator
                      color={colors.common.white}
                      size="large"
                    />
                  </View>
                ) : (
                  <View
                    style={{
                      height: 150,
                    }}
                  />
                )
              }
              contentContainerStyle={{
                backgroundColor: colors.common.black,
              }}
              maintainVisibleContentPosition={{
                minIndexForVisible: 0,
              }}
              onEndReached={fetchMoreItems}
              onEndReachedThreshold={0.3}
              onScroll={handleScroll}
              onScrollBeginDrag={() => {
                bottomSheetModalRef.current?.snapToIndex(1);
              }}
            />
          </Show>
        </View>
      </View>
    </BottomSheetModal>
  );
};

const styles = StyleSheet.create({
  // eslint-disable-next-line react-native/no-unused-styles
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 16,
  },
  contentContainer: {
    alignItems: 'center',
    borderTopLeftRadius: 16,

    borderTopRightRadius: 16,
    flex: 1,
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
