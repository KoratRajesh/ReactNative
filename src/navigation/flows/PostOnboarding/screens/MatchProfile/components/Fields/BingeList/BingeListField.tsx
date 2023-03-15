import { useRef, useState } from 'react';
import { View } from 'react-native';
import { Image } from 'expo-image';

import {
  BottomSheet,
  BottomSheetRef,
  Carousel,
  IconButton,
  Show,
  StyledText,
  ThunderBoltIcon,
} from '@components';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props } from './types';
import type { WatchlistItem } from '@types';
import BottomSheetContent from './BottomSheetContent';

const ASPECT_RATIO = 193 / 295;

const BingeListField = ({ data }: Props) => {
  const iceBreakerSheetRef = useRef<BottomSheetRef>(null);
  const [selectedSheetItem, setSelectedSheetItem] =
    useState<WatchlistItem | null>(null);

  const renderedTiles = data.map((item) => {
    const openSheet = () => {
      setSelectedSheetItem(item);
      if (iceBreakerSheetRef.current) {
        iceBreakerSheetRef.current.present();
      }
    };

    return (
      <View key={item.externalId} style={styles.tileWrapper}>
        <View key={item.externalId} style={styles.tile}>
          <Image
            contentFit="cover"
            source={item.thumbnailUrl}
            style={styles.image}
          />
          <View style={styles.iceBreakerWrapper}>
            <IconButton
              colorScheme="yellow"
              icon={<ThunderBoltIcon size={dimensions[3.5]} />}
              size="sm"
              onPress={openSheet}
            />
          </View>
        </View>
        <StyledText style={styles.tileName} variant="c1-m">
          {item.name}
        </StyledText>
      </View>
    );
  });

  return (
    <>
      <View style={styles.contentWrapper}>
        <StyledText style={styles.title} variant="b1-m">
          My binge list
        </StyledText>
        <Carousel
          hasBullets
          isNested
          aspectRatio={ASPECT_RATIO}
          columnsPerTile={4}
        >
          {renderedTiles}
        </Carousel>
      </View>
      <BottomSheet ref={iceBreakerSheetRef}>
        <Show when={!!selectedSheetItem}>
          <BottomSheetContent data={selectedSheetItem!} name="Sydney" />
        </Show>
      </BottomSheet>
    </>
  );
};

export default BingeListField;
