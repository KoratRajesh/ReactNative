import { useCallback, useEffect, useRef } from 'react';
import { View, StyleSheet } from 'react-native';
import FastImage from 'react-native-fast-image';
import * as Haptics from 'expo-haptics';
import { useSharedValue } from 'react-native-reanimated';
import { borderWidths } from '@foundation';
import { SortableList } from '@components';
import { styles } from './styles';

import type { Props, RenderCardProps, TransformedData } from './types';
import { Positions } from '@components/shared/SortableList/config';
import { areObjectsEqual } from '@utils';

const CardRender = ({
  onShuffleImages,
  onTaoAddInsights,
  onTapRemoveInsite,
}: Props) => {
  const dataToRender: () => [string, TransformedData][] = useCallback(() => {
    return Array.from({ length: 10 }, (_, index) => [
      `placeholder-${index + 1}`,
      {
        cloudinary: '',
        local: '',
        status: 'initial',
        uuid: `placeholder-${index + 1}`,
        id: index + 1,
        externalId: '',
        externalSource: '',
        publicId: '',
      },
    ]);
  }, []);

  const finalSetOfImages = useCallback(
    () => dataToRender().map((photo) => photo[1]),
    [dataToRender]
  );

  const positions = useSharedValue<Positions>(
    Object.fromEntries(
      finalSetOfImages().map((child, index) => [child.uuid, index])
    )
  );

  const initialPositionRef = useRef<Positions>(positions.value);

  const shuffleImages = useCallback(
    (newPositions: Positions) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      if (!areObjectsEqual(newPositions, initialPositionRef.current)) {
        onShuffleImages(newPositions, initialPositionRef.current);
        initialPositionRef.current = newPositions;
      }
    },
    [onShuffleImages]
  );

  useEffect(() => {
    positions.value = Object.fromEntries(
      finalSetOfImages().map((child, index) => [child.uuid, index])
    );
  }, [finalSetOfImages, positions]);

  return (
    <View style={{ marginLeft: 7 }}>
      <SortableList
        isEditingEnabled={false}
        positions={positions}
        onDragEnd={shuffleImages}
        onActivated={() =>
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
        }
      >
        {dataToRender().map(([id, photoData]) => (
          <RenderCard
            key={id}
            data={photoData}
            onTapAdd={onTaoAddInsights}
            onTapRemove={onTapRemoveInsite}
          />
        ))}
      </SortableList>
    </View>
  );
};

const RenderCard = ({ data }: RenderCardProps & { data: TransformedData }) => {
  return (
    <View
      style={[
        styles.card,
        styles.nonEmptyCard,
        {
          borderWidth:
            data.status === 'initial' ? borderWidths.normal : borderWidths.zero,
        },
      ]}
    >
      <FastImage
        resizeMode="cover"
        source={require('@images/meme-personality-insights/temp.png')}
        style={[styles.image, StyleSheet.absoluteFillObject]}
      />
    </View>
  );
};

export default CardRender;
