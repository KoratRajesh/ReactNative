import { useRef, useState } from 'react';
import { Dimensions, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { PrimaryButton, StyledText, UnlockIcon } from '@components';
import { colors } from '@foundation';
import CardFrame from '../CardFrame';
import { Props } from './types';
import styles from './styles';
import Carousel, { ICarouselInstance } from 'react-native-reanimated-carousel';

const screenWidth = Dimensions.get('screen').width;

const TwoXProfilesCard = ({ isFirstCard }: Props) => {
  console.log(isFirstCard);
  // const { data: assets } = useAppAssets({ select: (data) => data.other });
  // const assetMap = useMemo(() => {
  //   if (!assets)
  //     return {
  //       wave: '',
  //       exhausted: '',
  //     };
  //   return {
  //     wave: assets['two-x-wave'],
  //     exhausted: assets['two-x-exhausted'],
  //   };
  // }, [assets]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const ref = useRef<ICarouselInstance>(null);

  // useEffect(() => {
  //   if (!isFirstCard) return;
  //   const todayDate = new Date().toISOString().split('T')[0];
  //   const eventDate = primitiveStorage.getString(
  //     MetaInfoStorageKeys.Memes2xExhaustedEventDate
  //   );
  //   const isNewDay = todayDate !== eventDate;
  //   if (isNewDay) {
  //     primitiveStorage.set(
  //       MetaInfoStorageKeys.Memes2xExhaustedEventDate,
  //       todayDate
  //     );
  //     AnalyticsManager.logEvent({
  //       eventType: EventEnum.MemeExhaustion,
  //       eventName: '2x supply exhausted',
  //     });
  //   }
  // }, [isFirstCard]);

  const onPressGet2x = () => {};
  const renderTile = ({ item, index }: { item: string; index: number }) => {
    console.log(index, item);
    return (
      <View style={styles.cardWrap}>
        <FastImage
          resizeMode="cover"
          source={require('@images/meme-swipe-screen/confused.jpg')}
          style={styles.profileImage}
        />
      </View>
    );
  };

  const onSnapToItem = (index: number) => {
    setCurrentIndex(index);
  };

  return (
    <CardFrame extraStyles={{ borderWidth: 0 }}>
      <FastImage
        source={require('@images/meme-swipe-screen/sw-bg.webp')}
        style={styles.bgImage}
      />
      <View style={styles.wrapper}>
        <View
          style={{
            alignItems: 'center',
            flex: 1,
          }}
        >
          <Carousel
            ref={ref}
            loop
            pagingEnabled
            data={['1', '2', '3', '4', '5', '6']}
            defaultIndex={currentIndex}
            mode="parallax"
            renderItem={renderTile}
            vertical={false}
            width={screenWidth}
            modeConfig={{
              parallaxScrollingScale: 1,
              parallaxAdjacentItemScale: 0.76,
              parallaxScrollingOffset: 140,
            }}
            onSnapToItem={onSnapToItem}
          />
        </View>
        <View
          style={{
            gap: 20,
            alignItems: 'center',
          }}
        >
          <View style={{ gap: 12 }}>
            <StyledText style={styles.titleText} variant="h3">
              Get more profiles that match your vibe
            </StyledText>
            <StyledText style={styles.infoText} variant="b1-m">
              You can swipe memes at 12 AM ⏰ again or double today’s limit!
            </StyledText>
          </View>
          <PrimaryButton
            icon={<UnlockIcon color={colors.common.white} size={16} />}
            label={'Get 2x profiles'}
            onPress={onPressGet2x}
          />
        </View>
      </View>
    </CardFrame>
  );
};

export default TwoXProfilesCard;
