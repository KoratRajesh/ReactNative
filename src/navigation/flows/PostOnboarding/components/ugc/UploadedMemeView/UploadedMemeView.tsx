import { useCallback, useRef, useState } from 'react';
import {
  Dimensions,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { FlatList } from 'react-native-gesture-handler';
import FastImage from 'react-native-fast-image';
import {
  calculateItemWitdh,
  gutter,
} from '@navigation/flows/PostOnboarding/screens/UGC/screens/UgcMemePreview/gridCalculator';
import {
  CrossIcon,
  DeleteMemeModal,
  EyeIcon,
  PinIcon,
  PlusIcon,
  Show,
  StyledText,
} from '@components';
import { colors, dimensions } from '@foundation';

import { Blurhash } from 'react-native-blurhash';
import { NewUgcMeme } from '@types';
import { useNavigation } from '@react-navigation/native';
import { MatchSuggestionScreenNavigationProp } from '@navigation/flows/PostOnboarding/screens/MatchRec/types';
import { CrossButtonProps, Props } from './types';
import styles from './styles';
import { useDeleteMemeMutation, useModalDisclosure } from '@hooks';

const itemWidth = calculateItemWitdh(20, 6, Dimensions.get('screen').width);
const BLUE_BORDER = colors.divider.dividerBlueDiv;
const UploadedMemeView = ({ data }: Props) => {
  const navigation = useNavigation<MatchSuggestionScreenNavigationProp>();

  const { closeModal, isModalOpen, openModal } = useModalDisclosure();
  const [currentIndex, setCurrentIndex] = useState(0);

  const { mutateAsync, isLoading } = useDeleteMemeMutation({
    // publishSection: data[currentIndex]?.parentSection == 'memeverse' ? 2 : 1,
    publishSection: 1,
    onSuccess: () => {
      closeModal();
    },
  });

  const [imageDimensions, setImageDimensions] = useState({
    height: 0,
    width: 0,
  });
  const viewabilityConfig = useRef({
    minimumViewTime: 100,
    itemVisiblePercentThreshold: 70,
  }).current;

  const onViewableItemsChanged = useCallback(({ viewableItems }) => {
    if (viewableItems.length > 0) {
      setCurrentIndex(viewableItems[0].index);
    }
  }, []);

  const navigateToMemesPreview = useCallback(
    (index: number) => {
      navigation.navigate('UGC', {
        screen: 'UgcMemePreview',
        params: { index, publishSection: 1 },
      });
    },
    [navigation]
  );

  const onPressItem = useCallback(
    (item: NewUgcMeme, index: number) => {
      navigateToMemesPreview(index);
    },
    [navigateToMemesPreview]
  );

  const deleteMeme = async () => {
    await mutateAsync({ ugc_meme_ids: [data[currentIndex]?.ugcMemeId ?? 0] });
  };

  const onPressAddMeme = () => {
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.UGC,
    //   eventName: 'View All press',
    // });
    navigation.navigate('UGC', {
      screen: 'MemeProfile',
      params: { canGoBack: true, openAddMeme: true },
    });
  };
  const onPressViewAll = () => {
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.UGC,
    //   eventName: 'View All press',
    // });
    navigation.navigate('UGC', {
      screen: 'MemeProfile',
      params: { canGoBack: true },
    });
  };

  const renderItem = ({ item, index }) => {
    const isVideo = item.mediaType === 'video';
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
                borderColor: BLUE_BORDER,
                borderWidth: 1.2,
                width: itemWidth,
              },
            ]}
          >
            <Blurhash
              blurhash={item.contentBlurhash}
              style={StyleSheet.absoluteFillObject}
            />
            <FastImage
              resizeMode="contain"
              source={{ uri: item.thumbnailUrl }}
              style={styles.image}
            />
            <Show when={item.isPinned}>
              <View style={styles.pin}>
                <PinIcon
                  color={colors.common.white}
                  fillColor={colors.common.white}
                  size={dimensions[4]}
                />
              </View>
            </Show>
          </View>
          <Show when={isVideo}>
            <FastImage
              source={require('@images/UGCFlow/MemePreview.webp')}
              style={[
                styles.playButton,
                {
                  top: imageDimensions.height / 2 - 16,
                  left: imageDimensions.width / 2 - 16,
                },
              ]}
            />
          </Show>
        </Pressable>
        <CrossButton onPress={openModal} />
      </View>
    );
  };

  return (
    <View style={styles.contentWrapper}>
      <View style={styles.header}>
        <Pressable style={styles.headerButton} onPress={onPressViewAll}>
          <EyeIcon color={colors.primary.yaleBlue} />
          <StyledText style={styles.title} variant="b2-m">
            View all
          </StyledText>
        </Pressable>
        <Pressable style={styles.headerButton} onPress={onPressAddMeme}>
          <PlusIcon color={colors.primary.yaleBlue} />
          <StyledText style={styles.title} variant="b2-m">
            Add
          </StyledText>
        </Pressable>
      </View>
      <FlatList
        disableIntervalMomentum
        horizontal
        pagingEnabled
        bounces={false}
        contentContainerStyle={styles.contentContainerStyle}
        data={data}
        decelerationRate={Platform.OS === 'ios' ? 0 : 'fast'}
        renderItem={renderItem}
        scrollEnabled={data.length > 1}
        scrollEventThrottle={16}
        showsHorizontalScrollIndicator={false}
        snapToInterval={itemWidth + gutter}
        viewabilityConfig={viewabilityConfig}
        onViewableItemsChanged={onViewableItemsChanged}
      />
      <DeleteMemeModal
        deleteMeme={deleteMeme}
        ids={[data[currentIndex]?.ugcMemeId ?? 0]}
        isLoading={isLoading}
        isVisible={isModalOpen}
        textKey="memeverse"
        onClose={closeModal}
      />
    </View>
  );
};

export default UploadedMemeView;

const CrossButton = ({ onPress }: CrossButtonProps) => {
  return (
    <Pressable style={styles.crossButton} onPress={onPress}>
      <CrossIcon color={colors.common.white} size={dimensions[3.5]} />
    </Pressable>
  );
};
