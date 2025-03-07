import { Dimensions, Platform, Pressable, View, ViewStyle } from 'react-native';
import { Show, StyledText } from '@components';
import { useModalDisclosure } from '@hooks';
import styles from './styles';
import type { Props } from './types';
import { FlatList } from 'react-native-gesture-handler';
import ImageListModal from '../../../../ImageListModal';
import ComplimentSection from '../../ComplimentSection';
import { colors } from '@foundation';
import {
  calculateItemWitdh,
  gutter,
} from '@navigation/flows/PostOnboarding/screens/UGC/screens/UgcMemePreview/gridCalculator';
import FastImage from 'react-native-fast-image';
import { useCallback, useRef, useState } from 'react';

const itemWidth = calculateItemWitdh(20, 6, Dimensions.get('screen').width);
const PersonalityInsightsField = ({ data, variant, matchType }: Props) => {
  const { isModalOpen, initialVisibleIndex, closeModal } = useModalDisclosure();
  const modalTitle = `My personality`;
  const interestList = data.map((artist) => ({
    contentUrl: artist.thumbnailUrl,
    title: artist.name,
    externalId: artist.externalId,
  }));
  const backgroundStyles = {
    backgroundColor:
      variant === 'blue'
        ? colors.common.white
        : colors.greenShades.matchRecCard,
  };
  const bottomBorderStyles: ViewStyle = {
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
  };

  const showComplimentSection = variant == 'green' && matchType === 'pending';

  const newData = [
    { id: '1', title: 'Card 1' },
    { id: '2', title: 'Card 2' },
    { id: '3', title: 'Card 3' },
    { id: '4', title: 'Card 4' },
    { id: '5', title: 'Card 5' },
  ];
  const [currentIndex, setCurrentIndex] = useState(0);
  const viewabilityConfig = useRef({
    minimumViewTime: 100,
    itemVisiblePercentThreshold: 70,
  }).current;

  const onViewableItemsChanged = useCallback(({ viewableItems }) => {
    if (viewableItems.length > 0) {
      setCurrentIndex(viewableItems[0].index);
    }
  }, []);

  const [imageDimensions, setImageDimensions] = useState({
    height: 0,
    width: 0,
  });
  console.log(currentIndex, imageDimensions); //TODO:

  const onPressItem = useCallback((item: number, index: number) => {
    console.log(item, index);
  }, []);

  const renderItem = ({ item, index }) => {
    return (
      <View>
        <Pressable
          key={item.externalId}
          style={styles.tileWrapper}
          onLayout={(e) => setImageDimensions(e.nativeEvent.layout)}
          onPress={() => onPressItem(item, index)}
        >
          <View
            style={[
              styles.tile,
              {
                width: itemWidth,
              },
            ]}
          >
            <FastImage
              resizeMode="cover"
              source={require('@images/meme-personality-insights/temp.png')}
              style={styles.image}
            />
          </View>
        </Pressable>
      </View>
    );
  };

  return (
    <View style={{ gap: 1.5 }}>
      <View
        style={[
          styles.contentWrapper,
          backgroundStyles,
          !showComplimentSection ? bottomBorderStyles : null,
        ]}
      >
        <StyledText style={styles.title} variant="h4">
          My personality
        </StyledText>
        <FlatList
          disableIntervalMomentum
          horizontal
          pagingEnabled
          bounces={false}
          contentContainerStyle={styles.contentContainerStyle}
          data={newData}
          decelerationRate={Platform.OS === 'ios' ? 0 : 'fast'}
          renderItem={renderItem}
          scrollEnabled={data.length > 1}
          scrollEventThrottle={16}
          showsHorizontalScrollIndicator={false}
          snapToInterval={itemWidth + gutter}
          viewabilityConfig={viewabilityConfig}
          onViewableItemsChanged={onViewableItemsChanged}
        />
      </View>
      <ImageListModal
        isVisible={isModalOpen}
        title={modalTitle}
        visibleTileIndex={initialVisibleIndex}
        imageList={interestList.map((interest) => ({
          uri: interest.contentUrl,
        }))}
        onClose={closeModal}
      />
      <Show when={showComplimentSection}>
        <ComplimentSection
          borderRadius={16}
          section="PERSONALITY_INSIGHT"
          variant={variant}
        />
      </Show>
    </View>
  );
};

export default PersonalityInsightsField;
