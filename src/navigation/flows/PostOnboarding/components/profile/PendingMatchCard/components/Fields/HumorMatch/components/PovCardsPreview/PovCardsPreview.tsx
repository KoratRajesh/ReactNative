import {
  Carousel,
  StyledText
} from '@components';
import { borderRadii, colors, dimensions } from '@foundation';
import { useCallback, useMemo, useRef, useState } from 'react';
import { Dimensions, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ComplimentSection } from '../../../../../';
import styles from './styles';
import type { Props } from './types';

const PovCardsPreview = ({
  onClose,
  variant,
  povDetails,
  version,
  onSnapToItem,
  showComplimentSection,
  onTapCompliment,
  selectedIndex,
}: Props) => {
  const { top } = useSafeAreaInsets();
  const carouselRef = useRef(null);

  // Memoized data processing
  const listToRender = useMemo(() => {
    const modifiedList = [...povDetails];
    if (version === 0) {
      modifiedList.unshift(povDetails[0]);
    }
    return modifiedList
      .filter(
        (item) =>
          item.cardType === 'schmooze_predicts' &&
          item.prompt !== undefined &&
          item.prompt.length > 0
      )
      .flatMap((item) => item.prompt);
  }, [povDetails, version]);

  const [currentIndex, setCurrentIndex] = useState(selectedIndex);

  // Optimized navigation handlers
  const onPressPrev = useCallback(() => {
    if (currentIndex > 0) {
      carouselRef.current?.scrollTo({ index: currentIndex - 1 });
    }
  }, [currentIndex]);

  const onPressNext = useCallback(() => {
    if (currentIndex < listToRender.length - 1) {
      carouselRef.current?.scrollTo({ index: currentIndex + 1 });
    }
  }, [currentIndex, listToRender.length]);

  const handleSnapToItem = useCallback((index: number) => {
    setCurrentIndex(index);
    onSnapToItem?.(index);
  }, [onSnapToItem]);

  const handleTapCompliment = useCallback((index: number) => {
    onTapCompliment(index);
  }, [onTapCompliment]);

  // Memoized compliment section
  const ComplimentSectionMemo = useMemo(() => {
    if (!showComplimentSection) return null;

    return (
      <ComplimentSection
        bgColor={colors.background.tidalGreen}
        borderRadius={borderRadii.sm}
        section="POV_MEMES"
        variant={variant}
        onPress={() => handleTapCompliment(currentIndex)}
      />
    );
  }, [showComplimentSection, variant, handleTapCompliment, currentIndex]);

  // Optimized render item with reduced animation complexity
  const renderItem = useCallback(({ item: prompt }: { item: string }) => {
    return (
      <View style={styles.renderItemWrap}>
        <View style={styles.insightWrap}>
          <StyledText style={styles.insightText} variant="h2">
            {prompt}
          </StyledText>
        </View>
      </View>
    );
  }, []);

  return (
    <View style={styles.wrapper}>
      <View style={[styles.headerView, { paddingTop: top }]}>
        <Pressable style={styles.closeButtonWrap} onPress={onClose}>
          <View style={{ width: dimensions[6], height: dimensions[6] }} />
        </Pressable>
        <StyledText style={styles.insightsCount}>
          {`${currentIndex + 1}/${listToRender.length}`}
        </StyledText>
      </View>

      <View style={styles.content}>
        <View style={styles.cardsView}>
          <View style={styles.carouselWrap}>
            <Carousel
              data={listToRender}
              height={Dimensions.get('screen').height * 0.6}
              initialIndex={selectedIndex}
              renderItem={renderItem}
              vertical={false}
              width={Dimensions.get('screen').width}
              onSnapToItem={handleSnapToItem}
            />
          </View>
        </View>

        <View style={styles.footerView}>
          <Pressable
            disabled={currentIndex === 0}
            style={{ opacity: currentIndex > 0 ? 1 : 0 }}
            onPress={onPressPrev}
          >
            <View style={{
              width: dimensions[12],
              height: dimensions[12],
              backgroundColor: colors.common.white,
              borderRadius: dimensions[6],
              justifyContent: 'center',
              alignItems: 'center'
            }}>
              <StyledText>←</StyledText>
            </View>
          </Pressable>

          <View style={{ flex: 1 }}>
            {ComplimentSectionMemo}
          </View>

          <Pressable
            disabled={currentIndex === listToRender.length - 1}
            style={{ opacity: currentIndex < listToRender.length - 1 ? 1 : 0 }}
            onPress={onPressNext}
          >
            <View style={{
              width: dimensions[12],
              height: dimensions[12],
              backgroundColor: colors.common.white,
              borderRadius: dimensions[6],
              justifyContent: 'center',
              alignItems: 'center'
            }}>
              <StyledText>→</StyledText>
            </View>
          </Pressable>
        </View>
      </View>
    </View>
  );
};

export default PovCardsPreview;
