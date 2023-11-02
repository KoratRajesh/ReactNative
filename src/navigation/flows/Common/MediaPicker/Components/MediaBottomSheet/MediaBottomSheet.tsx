import { Image } from 'react-native';
import { View, StyleSheet, Dimensions, Pressable } from 'react-native';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { BottomSheetRef, Show, StyledText } from '@components';
import { colors } from '@foundation';

import { GalleryMediaItem } from '@hooks';
import { FlatList } from 'react-native-gesture-handler';

type Props = {
  data: GalleryMediaItem[];
  maxLimit: number;
  fetchMoreItems: () => void;
};
const width = Dimensions.get('screen').width / 4;
const Component = ({ item, fetchMoreItems }) => (
  <Pressable onPress={fetchMoreItems}>
    <Image
      progressiveRenderingEnabled
      source={{ uri: item.uri }}
      style={{
        width: width,
        height: width,
      }}
    />
  </Pressable>
);

const MediaBottomSheet = ({ data, fetchMoreItems, maxLimit }: Props) => {
  const bottomSheetModalRef = useRef<BottomSheetRef>(null);
  const snapPoints = useMemo(() => ['50%', '90%'], []);
  console.log(data.length);
  // const [selected, setSelected] = useState([] as GalleryMediaItem[]);
  useEffect(() => {
    bottomSheetModalRef.current?.present();
  }, []);

  const renderItem = useCallback(
    ({ item }) => <Component fetchMoreItems={fetchMoreItems} item={item} />,
    [fetchMoreItems]
  );

  const getItemLayout = useCallback((data, index) => {
    return {
      length: width,
      offset: width * index,
      index,
    };
  }, []);
  const COLOR = '#042337';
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
          <StyledText
            style={{
              color: colors.white,
            }}
          >
            Recents
          </StyledText>
          <StyledText>
            Selected {2} of {maxLimit}
          </StyledText>
        </View>
        <View
          style={{
            flex: 1,
            width: '100%',
          }}
        >
          <Show fallback={<View />} when={data.length > 0}>
            <FlatList
              data={data}
              getItemLayout={getItemLayout}
              keyExtractor={(item) => item.id}
              // maxToRenderPerBatch={20}
              numColumns={4}
              // scrollEventThrottle={8}
              renderItem={renderItem}
              // updateCellsBatchingPeriod={50}
              // windowSize={21}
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
