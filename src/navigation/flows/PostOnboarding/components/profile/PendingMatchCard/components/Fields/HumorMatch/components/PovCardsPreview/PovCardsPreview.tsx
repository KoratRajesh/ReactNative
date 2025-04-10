import { Dimensions, Pressable, View } from 'react-native';
import type { Props } from './types';
import { ArrowIcon, CrossIcon, IconButton, StyledText } from '@components';
import Carousel from 'react-native-reanimated-carousel';
import { ICarouselInstance } from 'react-native-reanimated-carousel';
import { useMemo, useRef, useState } from 'react';
import { colors, dimensions } from '@foundation';
import styles from './styles';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import BothVibeGradientHeader from '../BothVibeGradientHeader';

const PovCardsPreview = ({
  povDetails,
  version,
  onSnapToItem,
  onClose,
}: Props) => {
  const { width } = Dimensions.get('window');
  const { top, bottom } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[14]) };
  const bottomMenuStyle = { paddingBottom: Math.max(bottom, dimensions[6]) };

  const [headerHeight, setHeaderHeight] = useState(0);
  const [footerHeight, setFooterHeight] = useState(0);
  const carouselHeight = width - headerHeight - footerHeight;
  const imageWidth = Dimensions.get('screen').width - dimensions[4];
  console.log(carouselHeight);

  const ref = useRef<ICarouselInstance>(null);
  const listToRender = useMemo(() => {
    const modifiedList = [...povDetails];
    if (version == 0) {
      modifiedList.unshift(povDetails[0]);
    }
    return modifiedList;
  }, [povDetails, version]);
  const onPressPrev = () => {
    ref.current?.scrollTo({ count: -1, animated: true });
  };

  const onPressNext = () => {
    ref.current?.scrollTo({ count: 1, animated: true });
  };

  const renderItem = ({ index }) => {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor:
            index === 0 ? colors.red : colors.background.arcticBlue,
          justifyContent: 'flex-end',
        }}
      >
        <StyledText>Hellow</StyledText>
      </View>
    );
  };

  return (
    <View style={styles.wrapper}>
      <LinearGradient
        colors={['#194649', '#13233B']}
        locations={[0, 1]}
        style={styles.screenBgGradient}
      />
      <View
        style={[styles.headerView, wrapperStyle]}
        onLayout={(event) => setHeaderHeight(event.nativeEvent.layout.height)}
      >
        <Pressable style={styles.closeButtonWrap} onPress={onClose}>
          <CrossIcon color={colors.background.white} size={dimensions[5]} />
        </Pressable>
      </View>
      <BothVibeGradientHeader />
      <View style={styles.cardsView}>
        <View
          style={{
            width: width,
            alignSelf: 'center',
          }}
        >
          <Carousel
            ref={ref}
            pagingEnabled
            data={listToRender}
            loop={listToRender.length > 1}
            renderItem={renderItem}
            style={styles.insideWrapper}
            testID={'test'}
            width={imageWidth}
            panGestureHandlerProps={{
              activeOffsetX: [-10, 10],
            }}
            onSnapToItem={onSnapToItem}
          />
        </View>
        {/* <DynamicCarousel
          ref={ref}
          loop
          data={listToRender}
          imageHeight={carouselHeight}
          imageWidth={imageWidth}
          isSwipeEnabled={false}
          paginationEnabled={false}
          renderItem={renderItem}
          styles={[
            styles.insideWrapper,
            !showComplimentSection ? styles.blueVariantBorder : null,
          ]}
          onSnapToItem={snapToItem}
          onScrollStart={() => {
            setShowTapLottie(false);
          }}
        /> */}
      </View>
      <View
        style={[styles.footerView, bottomMenuStyle]}
        onLayout={(event) => setFooterHeight(event.nativeEvent.layout.height)}
      >
        <View style={{ transform: [{ scaleX: -1 }] }}>
          <IconButton
            showShadow
            icon={<ArrowIcon size={dimensions[5]} />}
            size="xl"
            onPress={onPressPrev}
          />
        </View>
        <StyledText>1/2</StyledText>
        <IconButton
          showShadow
          icon={<ArrowIcon size={dimensions[5]} />}
          size="xl"
          onPress={onPressNext}
        />
      </View>
    </View>
  );
};

export default PovCardsPreview;
