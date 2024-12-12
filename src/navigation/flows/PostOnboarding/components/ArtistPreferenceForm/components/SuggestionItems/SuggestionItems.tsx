import { PlusIcon, Show, StyledText, TickIcon } from '@components';
import { colors, dimensions } from '@foundation';
import { ReactNode, useState } from 'react';
import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { ItemRowProps } from './types';
import styles from './styles';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppAssets } from '@hooks';

const SuggestionItems = ({ items, maxItemsCount, onClick }: ItemRowProps) => {
  const [isImageLoadedArray, setIsImageLoadedArray] = useState(
    Array(items.length).fill(false)
  );
  const { data: loader } = useAppAssets({
    select: (data) => data.other['music-loading'],
  });

  const renderedItems: ReactNode[] = [];
  items.forEach((item, index) => {
    const onClickItem = () => {
      onClick(item);
    };
    const onImageLoad = () => {
      setIsImageLoadedArray((prevArray) => {
        const newArray = [...prevArray];
        newArray[index] = true;
        return newArray;
      });
    };

    const placeholderURI = loader ?? '';

    const imgSource = isImageLoadedArray[index]
      ? item?.thumbnailUrl
      : placeholderURI;
    renderedItems.push(
      <View key={item?.externalId ?? ''} style={styles.rowItem}>
        <Pressable style={styles.rowItemImage} onPress={onClickItem}>
          <View>
            <FastImage
              source={{ uri: imgSource, cache: 'web' }}
              style={{ aspectRatio: 0.7, width: '100%', borderRadius: 6 }}
              onLoad={onImageLoad}
            />
            <Show when={item?.isSelected}>
              <View
                style={{
                  aspectRatio: 0.7,
                  width: '100%',
                  borderRadius: 6,
                  ...styles.selectedItem,
                }}
              />
            </Show>
          </View>
          <StyledText
            numberOfLines={2}
            variant="c1-m"
            style={{
              textAlign: 'center',
              marginTop: 8,
            }}
          >
            {item?.name}
          </StyledText>
        </Pressable>

        <Show
          fallback={<PlusButton onClickItem={onClickItem} />}
          when={item?.isSelected}
        >
          <TickButton />
        </Show>
      </View>
    );
  });

  for (let index = 0; index < maxItemsCount - items.length; index++) {
    renderedItems.push(
      <View key={`empty-${index + items.length}`} style={styles.emptyRowItem}>
        <FastImage
          source={require('@assets/images/user-profile-edit-screen/empty-music.webp')}
          style={{ height: dimensions[4], width: dimensions[4] }}
        />
      </View>
    );
  }

  return <View style={styles.row}>{renderedItems}</View>;
};

export default SuggestionItems;

const TickButton = () => (
  <LinearGradient
    colors={['#219557', '#3DB41F']}
    style={styles.rowItemIconButton}
  >
    <TickIcon color={colors.common.white} size={dimensions[3]} />
  </LinearGradient>
);

const PlusButton = ({ onClickItem }) => (
  <Pressable style={styles.rowItemIconButton} onPress={onClickItem}>
    <PlusIcon color={colors.common.white} size={dimensions[3]} />
  </Pressable>
);
