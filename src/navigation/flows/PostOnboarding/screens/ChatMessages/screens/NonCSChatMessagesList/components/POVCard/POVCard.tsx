import { BottomSheet, BottomSheetRef, Show, StyledText } from '@components';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Dimensions, Keyboard, Pressable, View } from 'react-native';
import Carousel, { ICarouselInstance } from 'react-native-reanimated-carousel';

// import CompatibleCategories from './CompatibleCategories';
import FastImage, { Source } from '@d11/react-native-fast-image';
import LottieView from 'lottie-react-native';
// import MemeCarousel from './MemeCarousel';
import { colors } from '@foundation';
import { useUserDetailsQuery } from '@hooks';
import { PovCardsPreview } from '@navigation/flows/PostOnboarding/components/profile/PendingMatchCard/components/Fields/HumorMatch/components';
import Pagination from '@navigation/flows/PostOnboarding/screens/Monetization/screens/Pricing/components/Pagination';
import styles from './styles';
import { InfoCardType, MatchInfoProps, POVInfoProps, Props } from './types';

const POVCard = ({
  humorScore,
  matchProfilePhoto,
  povDetails,
  version,
  usermatchType = 'NORMAL',
  matchName,
}: // onOpenFullScreen,
Props) => {
  const [currentInofCardIndex, setCurrentInofCardIndex] = useState(0);
  const renderInfoCardItem = ({ item }) => {
    return item === 'MatchInfo' ? (
      <MatchTypeInfoCard
        matchName={matchName}
        matchProfilePhoto={matchProfilePhoto}
        usermatchType={usermatchType}
      />
    ) : (
      <POVInfoCard
        humorScore={humorScore}
        matchProfilePhoto={matchProfilePhoto}
        povDetails={povDetails}
        version={version}
      />
    );
  };

  const [infoCards, setInfoCards] = useState<InfoCardType[]>(['POV']);
  useEffect(() => {
    if (usermatchType !== 'NORMAL') {
      setInfoCards(['MatchInfo', 'POV']);
    }
  }, [usermatchType]);

  return (
    <View style={styles.wrapper}>
      <Carousel
        data={infoCards}
        enabled={infoCards.length > 1}
        height={152}
        renderItem={renderInfoCardItem}
        style={styles.mainCarouselWrap}
        vertical={false}
        width={Dimensions.get('screen').width}
        onSnapToItem={(index) => setCurrentInofCardIndex(index)}
      />
      {infoCards?.length > 1 && (
        <View
          style={{
            flexDirection: 'row',
            gap: 4,
            alignContent: 'center',
            justifyContent: 'center',
            alignItems: 'center',
            marginTop: 8,
          }}
        >
          {Array.from({ length: 2 }, (_, k) => k).map((num, i) => (
            <Pagination
              key={num}
              backgroundColor={colors.primary.yaleBlue}
              currentIndex={currentInofCardIndex}
              index={i}
            />
          ))}
        </View>
      )}
    </View>
  );
};

const POVInfoCard = ({
  povDetails,
  humorScore,
  version,
  matchProfilePhoto,
}: POVInfoProps) => {
  const carouselRef = useRef<ICarouselInstance>(null);
  const bottomSheetRef = useRef<BottomSheetRef>(null);

  const [currentIndex, setCurrentIndex] = useState(0);

  const listToRender = useMemo(() => {
    const modifiedList = [...povDetails];
    if (version == 0) {
      modifiedList.unshift(povDetails[0]);
    }
    return modifiedList.filter((item) => item.cardType === 'schmooze_predicts');
  }, [povDetails, version]);

  const onTapPOVCard = useCallback(() => {
    if (listToRender.length > 0) {
      if (Keyboard.isVisible()) {
        Keyboard.dismiss();
      }
      bottomSheetRef.current?.present();
    }
  }, [listToRender]);

  const renderItem = useCallback(
    ({ item: povItem }) => {
      return (
        <Pressable style={styles.povItemWrap} onPress={onTapPOVCard}>
          <StyledText style={styles.insightText}>{povItem.prompt}</StyledText>
        </Pressable>
      );
    },
    [onTapPOVCard]
  );

  const closePreview = useCallback(() => {
    bottomSheetRef.current?.dismiss();
  }, []);

  const headerText = useMemo(
    () => (listToRender.length > 0 ? "HERE'S HOW BOTH VIBE!" : 'VIBE MATCH!'),
    [listToRender.length]
  );

  const fallbackText = useMemo(
    () => `You both are ${humorScore}% vibe matched!`,
    [humorScore]
  );

  const aiSparkSource = useMemo(
    () => require('@assets/images/chat-screen/ai-spark.webp'),
    []
  );

  const carouselWidth = useMemo(() => Dimensions.get('screen').width - 40, []);

  return (
    <>
      <Pressable style={styles.card} onPress={onTapPOVCard}>
        <View style={styles.header}>
          <FastImage source={aiSparkSource} style={styles.sparkIcon} />
          <StyledText style={styles.povHeaderText} variant="b2-m">
            {headerText}
          </StyledText>
          <FastImage source={aiSparkSource} style={styles.sparkIcon} />
        </View>
        <Show
          when={listToRender.length > 0}
          fallback={
            <View style={styles.fallbackContainer}>
              <StyledText>{fallbackText}</StyledText>
            </View>
          }
        >
          <View style={styles.carouselWrap}>
            <Carousel
              ref={carouselRef}
              vertical
              autoPlay={listToRender.length > 1}
              autoPlayInterval={3000}
              data={listToRender}
              enabled={false}
              height={52}
              renderItem={renderItem}
              width={carouselWidth}
              onSnapToItem={setCurrentIndex}
            />
          </View>
          <View style={styles.divider} />
          <Pressable onPress={onTapPOVCard}>
            <LottieView
              autoPlay
              hardwareAccelerationAndroid
              renderMode="HARDWARE"
              resizeMode="cover"
              source={require('@lottie/match-recommendation/memes-in-common.json')}
              style={styles.lottie}
            />
          </Pressable>
        </Show>
      </Pressable>
      <BottomSheet
        ref={bottomSheetRef}
        enablePanDownToClose={false}
        handleComponent={() => null}
        name="PovCardsPreview"
        snapPoints={['100%']}
        animationConfigs={{
          duration: 500,
        }}
      >
        <PovCardsPreview
          humorScore={humorScore}
          matchName=""
          matchProfilePhoto={matchProfilePhoto}
          matchType="schmooze"
          povDetails={povDetails}
          selectedIndex={currentIndex}
          showComplimentSection={false}
          variant="blue"
          version={version}
          onClose={closePreview}
          onTapCompliment={() => {}}
        />
      </BottomSheet>
    </>
  );
};

const MatchTypeInfoCard = ({
  matchName,
  usermatchType,
  matchProfilePhoto,
}: MatchInfoProps) => {
  const { data: userMedia } = useUserDetailsQuery({
    select: (data) => data.userMedia,
    notifyOnChangeProps: ['data'],
  });

  const badgeSource: Source | undefined = useMemo(() => {
    switch (usermatchType) {
      case 'COMPLIMENT':
        return require('@assets/images/chat-screen/compliment-b.webp');
      case 'SUPERLIKE':
        return require('@assets/images/chat-screen/supervibe-b.webp');
      case 'POKE':
        return require('@assets/images/poke/circularPoke.webp');
      default:
        return undefined;
    }
  }, [usermatchType]);

  const infoTitle: string =
    usermatchType === 'SUPERLIKE'
      ? 'Supervibe made you connect. It’s a match!'
      : usermatchType === 'COMPLIMENT'
      ? `Compliment has worked its magic 🪄 It's a match with ${matchName}!`
      : usermatchType === 'POKE'
      ? 'Poke made you connect. It’s a match!'
      : '';
  return (
    <View style={styles.matchTypeInfoCard}>
      <View
        style={{
          alignItems: 'center',
          height: 62,
        }}
      >
        <View style={styles.avatarWrapper}>
          <FastImage
            source={{ uri: userMedia?.[0]?.photoUrl ?? '' }}
            style={[styles.avatar, styles.photo1]}
          />
          <FastImage
            source={{ uri: matchProfilePhoto }}
            style={[styles.avatar, styles.photo2]}
          />
        </View>
        <Show when={badgeSource !== undefined}>
          <FastImage
            resizeMode="contain"
            source={badgeSource}
            style={styles.iconWrap}
          />
        </Show>
      </View>
      <View
        style={{
          justifyContent: 'center',
        }}
      >
        <StyledText style={styles.youConnect}>{infoTitle}</StyledText>
      </View>
    </View>
  );
};

export default POVCard;
