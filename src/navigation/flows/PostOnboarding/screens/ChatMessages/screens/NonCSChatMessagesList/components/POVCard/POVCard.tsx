import Carousel, { ICarouselInstance } from 'react-native-reanimated-carousel';
import { Dimensions, Keyboard, Pressable, View } from 'react-native';
import { BottomSheet, BottomSheetRef, Show, StyledText } from '@components';
import { useEffect, useMemo, useRef, useState } from 'react';

// import CompatibleCategories from './CompatibleCategories';
import FastImage, { Source } from '@d11/react-native-fast-image';
import LottieView from 'lottie-react-native';
// import MemeCarousel from './MemeCarousel';
import Pagination from '@navigation/flows/PostOnboarding/screens/Monetization/screens/Pricing/components/Pagination';
import { InfoCardType, MatchInfoProps, POVInfoProps, Props } from './types';
import { colors } from '@foundation';
import styles from './styles';
import { useUserDetailsQuery } from '@hooks';
import { PovCardsPreview } from '@navigation/flows/PostOnboarding/components/profile/PendingMatchCard/components/Fields/HumorMatch/components';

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

  const renderItem = ({ item: povItem }) => {
    return (
      <Pressable style={styles.povItemWrap} onPress={onTapPOVCard}>
        <StyledText style={styles.insightText}>{povItem.prompt}</StyledText>
      </Pressable>
    );
  };

  const closePreview = () => {
    bottomSheetRef.current?.dismiss();
  };

  const onTapPOVCard = () => {
    if (listToRender.length > 0) {
      if (Keyboard.isVisible()) {
        Keyboard.dismiss();
      }
      bottomSheetRef.current?.present();
    }
  };

  return (
    <>
      <Pressable style={styles.card} onPress={onTapPOVCard}>
        <View style={styles.header}>
          <FastImage
            source={require('@assets/images/chat-screen/ai-spark.webp')}
            style={{ height: 12, aspectRatio: 1 }}
          />
          <StyledText style={styles.povHeaderText} variant="b2-m">
            {listToRender.length > 0 ? `HERE’S HOW BOTH VIBE!` : 'VIBE MATCH!'}
          </StyledText>
          <FastImage
            source={require('@assets/images/chat-screen/ai-spark.webp')}
            style={{ height: 12, aspectRatio: 1 }}
          />
        </View>
        <Show
          when={listToRender.length > 1}
          fallback={
            <View style={{ paddingTop: 16 }}>
              <StyledText>{`You both are ${
                humorScore + '% '
              }vibe matched!`}</StyledText>
            </View>
          }
        >
          <>
            <View style={styles.carouselWrap}>
              <Carousel
                ref={carouselRef}
                // data={version === 0 ? ['1'] : ['1', '2']}
                // enabled={version !== 0}
                autoPlay={listToRender.length > 1}
                autoPlayInterval={4000}
                data={listToRender}
                enabled={listToRender.length > 1}
                height={52}
                renderItem={renderItem}
                vertical={false}
                width={Dimensions.get('screen').width - 40}
                onSnapToItem={(index) => setCurrentIndex(index)}
              />
            </View>
            {/* {listToRender?.length > 1 && (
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
                {Array.from({ length: listToRender.length }, (_, k) => k).map(
                  (num, i) => (
                    <Pagination
                      key={num}
                      backgroundColor={colors.primary.yaleBlue}
                      currentIndex={currentIndex}
                      index={i}
                    />
                  )
                )}
              </View>
            )} */}
            <View style={styles.divider} />
            <Pressable
              onPress={() => {
                // onOpenFullScreen();
                onTapPOVCard();
              }}
            >
              <LottieView
                autoPlay
                renderMode="HARDWARE"
                resizeMode="cover"
                source={require('@lottie/match-recommendation/memes-in-common.json')}
                style={styles.lottie}
              />
            </Pressable>
          </>
        </Show>
        {/* <StyledText
          variant="b2"
          style={{
            marginVertical: 12,
            color: colors.typography.onyx,
          }}
        >
          {currentIndex === 0 && version === 2
            ? 'Top compatible categories are'
            : 'Top compatible memes are'}
        </StyledText> */}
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
          matchName={''}
          matchProfilePhoto={matchProfilePhoto}
          matchType={'schmooze'}
          povDetails={povDetails}
          selectedIndex={currentIndex}
          showComplimentSection={false}
          variant={'blue'}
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
      default:
        return undefined;
    }
  }, [usermatchType]);

  const infoTitle: string =
    usermatchType === 'SUPERLIKE'
      ? 'Supervibe made you connect. It’s a match!'
      : usermatchType === 'COMPLIMENT'
      ? `Compliment has worked its magic 🪄 It's a match with ${matchName}!`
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
          flex: 1,
          justifyContent: 'center',
        }}
      >
        <StyledText style={styles.youConnect}>{infoTitle}</StyledText>
      </View>
    </View>
  );
};

export default POVCard;
