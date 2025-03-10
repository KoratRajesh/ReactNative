import { useCallback, useEffect, useRef } from 'react';
import { Pressable, View, StyleSheet } from 'react-native';
import FastImage from 'react-native-fast-image';
import * as Haptics from 'expo-haptics';
import { useSharedValue } from 'react-native-reanimated';
import { colors, dimensions } from '@foundation';
import {
  CrossIcon,
  IconButton,
  PlusIcon,
  Show,
  SortableList,
  StyledText,
} from '@components';
import { styles } from './styles';
import type {
  CrossButtonProps,
  PlusButtonProps,
  Props,
  RenderCardProps,
} from './types';
import { Positions } from '@components/shared/SortableList/config';
import { areObjectsEqual } from '@utils';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const CardRender = ({
  selectedPhotos,
  onTaoAddInsights,
  onTapRemoveInsite,
  onShuffleImages,
}: Props) => {
  const { bottom } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingBottom: Math.max(dimensions[12], bottom),
  };

  const dataToRender = useCallback(() => {
    const selectedPhotosArray = Array.from(selectedPhotos);
    while (selectedPhotosArray.length < 10) {
      selectedPhotosArray.push([
        'hello-${selectedPhotosArray.length}',
        {
          local: '',
          status: 'initial',
          cloudinary: 'hello-${selectedPhotosArray.length}',
          uuid:
            selectedPhotosArray.length > 8
              ? `placeholder-${selectedPhotosArray.length}`
              : `hello-${selectedPhotosArray.length}`,
        },
      ]);
    }
    return selectedPhotosArray;
  }, [selectedPhotos]);

  const finalSetOfImages = dataToRender().map((photo) => photo[1]);
  const positions = useSharedValue<Positions>(
    Object.assign(
      {},
      ...finalSetOfImages.map((child, index) => ({ [child.uuid]: index }))
    )
  );
  const initialPositionRef = useRef<Positions>(positions.value);

  const shuffleImages = useCallback(
    (newPositions: Positions) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const positionsRemainedSame = areObjectsEqual(
        newPositions,
        initialPositionRef.current
      );
      if (!positionsRemainedSame) {
        onShuffleImages(newPositions, initialPositionRef.current);
        initialPositionRef.current = newPositions;
      }
    },
    [onShuffleImages]
  );

  const renderCards = dataToRender().map((photo, index) => {
    const photoData = photo[1];
    return (
      <RenderCard
        key={photoData.uuid}
        id={photoData.uuid}
        index={index}
        isMainTagVisible={index === 0}
        photoData={photoData}
        onTapAdd={onTaoAddInsights}
        onTapRemove={onTapRemoveInsite}
      />
    );
  });

  useEffect(() => {
    positions.value = Object.assign(
      {},
      ...finalSetOfImages.map((child, index) => ({ [child.uuid]: index }))
    );
  }, [finalSetOfImages, positions]);

  return (
    <View style={[styles.wrapper, wrapperStyle]}>
      <SortableList
        isEditingEnabled
        positions={positions}
        onDragEnd={shuffleImages}
        onActivated={() =>
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
        }
      >
        {renderCards}
      </SortableList>
    </View>
  );
};

const RenderCard = ({ photoData, onTapRemove, onTapAdd }: RenderCardProps) => {
  return (
    <Pressable style={styles.card} onPress={onTapAdd}>
      <Show
        when={photoData.uuid?.includes('hello')}
        fallback={
          <View style={styles.addInsightWrap}>
            <PlusButton onTaoAddInsights={onTapAdd} />
            <StyledText style={styles.addInsiteText}>
              Add more insights
            </StyledText>
          </View>
        }
      >
        <>
          <FastImage
            resizeMode="cover"
            source={require('@images/meme-personality-insights/temp.png')}
            style={[styles.image, { ...StyleSheet.absoluteFillObject }]}
          />
          <RemoveButton onPress={onTapRemove} />
        </>
      </Show>
    </Pressable>
  );
};

const RemoveButton = ({ onPress }: CrossButtonProps) => {
  return (
    <View style={styles.crossButton}>
      <IconButton
        colorScheme="darkblue"
        size="md"
        icon={
          <CrossIcon color={colors.background.white} size={dimensions[4]} />
        }
        onPress={onPress}
      />
    </View>
  );
};

const PlusButton = ({ onTaoAddInsights }: PlusButtonProps) => {
  return (
    <View style={styles.plusButton}>
      <IconButton
        icon={<PlusIcon size={dimensions[4]} />}
        onPress={onTaoAddInsights}
      />
    </View>
  );
};

export default CardRender;
