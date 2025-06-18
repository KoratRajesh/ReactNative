import { CrossIcon, IconButton } from '@components';
import { colors, dimensions } from '@foundation';
import { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { ItemRowProps } from './types';
import styles from './styles';
import ImageWithFallback from '../ImageWithFallback';

const ItemRow = ({ items, maxItemsCount, onRemove, onPress }: ItemRowProps) => {
  const renderedItems: ReactNode[] = [];
  items.forEach((item) => {
    const removeItem = () => {
      onRemove(item);
    };
    renderedItems.push(
      <View key={item.externalId} style={styles.rowItem}>
        <ImageWithFallback
          fallbackImage={require('@images/common/no-image-fount-blue.webp')}
          imagelUrl={item.thumbnailUrl}
          style={styles.rowItemImage}
        />
        <Pressable style={styles.crossWrapper} onPress={removeItem}>
          <IconButton
            size="sm"
            icon={
              <CrossIcon color={colors.common.white} size={dimensions[3]} />
            }
            onPress={removeItem}
          />
        </Pressable>
      </View>
    );
  });

  for (let index = 0; index < maxItemsCount - items.size; index++) {
    renderedItems.push(
      <Pressable
        key={`empty-${index + items.size}`}
        style={styles.emptyRowItem}
        onPress={onPress}
      >
        <FastImage
          source={require('@assets/images/user-profile-edit-screen/empty-movies.webp')}
          style={{ height: dimensions[8], aspectRatio: 1 }}
        />
      </Pressable>
    );
  }

  return <View style={styles.row}>{renderedItems}</View>;
};

export default ItemRow;
