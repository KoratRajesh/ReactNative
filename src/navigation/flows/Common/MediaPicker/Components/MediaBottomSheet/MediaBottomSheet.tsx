import { Image } from 'react-native';
import { View, StyleSheet, Dimensions, Pressable } from 'react-native';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowIcon, BottomSheetRef, Show, StyledText } from '@components';
import { colors, gridSystem } from '@foundation';

import { GalleryMediaItem } from '@hooks';
import { FlatList } from 'react-native-gesture-handler';
import { useNavigation } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';
import FastImage from 'react-native-fast-image';
import { convertBase100ToHex } from '@utils';

type Props = {
  data: GalleryMediaItem[];
  maxLimit: number;
  selectedItems: GalleryMediaItem[];
  fetchMoreItems: () => void;
  onSelectItem: (item: GalleryMediaItem) => void;
  setAlbum: React.Dispatch<React.SetStateAction<string>>;
  currentSelectedItem?: GalleryMediaItem & {
    croppedUri?: string;
    scale?: number;
  };
};
const width = Dimensions.get('screen').width / 4;
const Component = ({
  item,
  onSelect,
  isSelected,
  selectedIndex,
  currentlySelected,
}) => {
  return (
    <Pressable
      style={
        {
          // borderWidth: isSelected ? 1.6 : 0,
          // borderColor: isSelected ? colors.tidalGreen : colors.black,
        }
      }
      onPress={onSelect}
    >
      <Image
        source={{ uri: item.uri }}
        style={{
          width: width,
          height: width,
        }}
      />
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
            borderColor: colors.white,
          }}
        />
      </Show>
      <Show when={currentlySelected}>
        <View
          style={{
            flex: 1,
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: 0,
            right: 0,
            backgroundColor: currentlySelected
              ? colors.black + convertBase100ToHex(40)
              : colors.transparent,
          }}
        >
          <View
            style={{
              backgroundColor: colors.tidalGreen,
              width: 1.6,
              height: Dimensions.get('screen').width / 4,
              position: 'absolute',
              left: 0,
              top: 0,
              bottom: 0,
            }}
          />
          <View
            style={{
              backgroundColor: colors.tidalGreen,
              width: 1.6,
              height: '100%',
              position: 'absolute',
              right: 0,
            }}
          />
          <View
            style={{
              backgroundColor: colors.tidalGreen,
              height: 1.6,
              width: '100%',
              position: 'absolute',
              top: 0,
            }}
          />
          <View
            style={{
              backgroundColor: colors.tidalGreen,
              height: 1.6,
              width: '100%',
              position: 'absolute',
              bottom: 0,
            }}
          />
        </View>
      </Show>
    </Pressable>
  );
};
type NavProps = NativeStackScreenProps<PostOnboardingFlowStackParamList>;

type NavigationProp = NavProps['navigation'];

const BACKGROUND_COLOR = '#3E474E';

const MediaBottomSheet = ({
  data,
  fetchMoreItems,
  maxLimit,
  setAlbum,
  selectedItems,
  currentSelectedItem,
  onSelectItem,
}: Props) => {
  const navigation = useNavigation<NavigationProp>();
  const bottomSheetModalRef = useRef<BottomSheetRef>(null);
  const snapPoints = useMemo(
    () => [
      Dimensions.get('screen').height -
        (gridSystem.nestedGrid.getWidthByColumns(6) * 4) / 3 -
        116,
      Dimensions.get('screen').height - 116,
    ],
    []
  );
  const [albumName, setAlbumName] = useState('Recents');
  // const [selected, setSelected] = useState([] as GalleryMediaItem[]);
  useEffect(() => {
    bottomSheetModalRef.current?.present();
  }, []);

  const renderItem = useCallback(
    ({ item }) => (
      <Component
        key={item.id}
        currentlySelected={currentSelectedItem?.id === item.id}
        isSelected={selectedItems.filter((i) => i.id === item.id).length > 0}
        item={item}
        selectedIndex={selectedItems.map((i) => i.id).indexOf(item.id)}
        onSelect={() => {
          onSelectItem(item);
        }}
      />
    ),
    [currentSelectedItem?.id, onSelectItem, selectedItems]
  );

  const getItemLayout = useCallback((data, index) => {
    return {
      length: width,
      offset: width * index,
      index,
    };
  }, []);
  const COLOR = '#0D476E';
  return (
    <BottomSheetModal
      ref={bottomSheetModalRef}
      enableDismissOnClose={false}
      enableHandlePanningGesture={false}
      enablePanDownToClose={false}
      handleComponent={null}
      handleHeight={0}
      index={0}
      snapPoints={snapPoints}
      backgroundStyle={{
        backgroundColor: COLOR,
      }}
    >
      <View style={styles.contentContainer}>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            width: '100%',
            paddingHorizontal: 12,
            paddingVertical: 12,
          }}
        >
          <Pressable
            style={{
              flexDirection: 'row',
              gap: 2,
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
              style={{
                color: colors.white,
              }}
            >
              {albumName}
            </StyledText>
            <View
              style={{
                transform: [{ rotate: '90deg' }],
              }}
            >
              <ArrowIcon color={colors.white} size={16} />
            </View>
          </Pressable>
          <View
            style={{
              flexDirection: 'row',
              gap: 4,
            }}
          >
            <StyledText
              style={{
                color: colors.white,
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
        <View
          style={{
            flex: 1,
            width: '100%',
          }}
        >
          <Show fallback={<View />} when={data.length > 0}>
            <FlatList
              contentContainerStyle={{ backgroundColor: BACKGROUND_COLOR }}
              data={data}
              getItemLayout={getItemLayout}
              keyExtractor={(item) => item.id}
              // decelerationRate={'fast'}
              // maxToRenderPerBatch={20}

              // updateCellsBatchingPeriod={50}
              // windowSize={21}

              numColumns={4}
              // scrollEventThrottle={8}
              renderItem={renderItem}
              onEndReached={fetchMoreItems}
              onEndReachedThreshold={0.8}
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
});

export default MediaBottomSheet;
