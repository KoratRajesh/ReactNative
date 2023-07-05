import { Dimensions, ImageBackground, Pressable, View } from 'react-native';
import RotatingImages from './RotatingImages/RotatingImages';
import {
  DynamicCarousel,
  FullScreenIcon,
  IconButton,
  OutlinedText,
  StyledText,
} from '@components';
import { Image } from 'expo-image';
import { styles } from './styles';
import { colors, dimensions } from '@foundation';
import type { Props } from './types';
import { useModalDisclosure, useUserDetailsQuery } from '@hooks';
import { useRef } from 'react';
import { ICarouselInstance } from 'react-native-reanimated-carousel';
import ImageListModal from '../../../../ImageListModal/ImageListModal';
import { AnalyticsManager, EventEnum } from '@managers';

const HumorMatchCard = ({
  variant,
  humorScore,
  matchName,
  matchProfilePhoto,
  povDetails,
  matchID,
}: Props) => {
  const { data: selfPhoto } = useUserDetailsQuery({
    select: (data) => data.userMedia,
    notifyOnChangeProps: ['data'],
  });
  // const [assets] = useAssets([require('@rive/user-profile-screen/UFO.riv')]);
  // const animationUrl = assets?.[0].localUri ?? '';
  const backgroundImage =
    variant === 'blue'
      ? require('@images/match-recommendation-screen/bluecard.webp')
      : require('@images/match-recommendation-screen/Greencard.webp');
  const bottomSource =
    variant === 'blue'
      ? require('@images/match-recommendation-screen/bluebottom.webp')
      : require('@images/match-recommendation-screen/Vector.webp');
  const compatibilityTextStyles = {
    color: variant === 'blue' ? colors.white : colors.black,
  };
  const imageWidth = Dimensions.get('screen').width - dimensions[10];
  const imageHeight = (imageWidth * 4) / 3;

  const { isModalOpen, initialVisibleIndex, closeModal, openModal } =
    useModalDisclosure();

  const ref = useRef<ICarouselInstance>(null);

  const onPressNext = (index: number) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MatchRecCard,
      eventName: 'Tap on X-Factor',
      properties: { otherUserId: matchID, index: index + 1 },
    });
    ref.current?.scrollTo({ count: 1, animated: true });
  };
  const onPressPrev = () => {
    ref.current?.scrollTo({ count: -1, animated: true });
  };

  return (
    <DynamicCarousel
      ref={ref}
      loop
      data={['1', ...povDetails.map((p) => p.prompt)]}
      imageHeight={imageHeight}
      imageWidth={imageWidth}
      renderItem={({ index }) => {
        const showModal = () => {
          AnalyticsManager.logEvent({
            eventType: EventEnum.MatchRecCard,
            eventName: 'Expand X-Factor',
            properties: { otherUserId: matchID, index: index + 1 },
          });
          openModal(index - 1);
        };

        if (index != 0) {
          return (
            <View style={styles.povContainer}>
              <View style={styles.upperDodgeContainer}>
                <StyledText style={styles.dodgeText} variant="h4">
                  {povDetails[index - 1].prompt}
                </StyledText>
              </View>
              <Pressable style={styles.previousButton} onPress={onPressPrev} />
              <Pressable
                style={styles.nextButton}
                onPress={() => onPressNext(index)}
              />
              <View style={styles.fullScreenIcon}>
                <IconButton
                  colorScheme="white"
                  size="sm"
                  icon={
                    <FullScreenIcon color={colors.black} size={dimensions[4]} />
                  }
                  onPress={showModal}
                />
              </View>
              <Image
                contentFit="contain"
                source={povDetails[index - 1].contentUrl}
                style={styles.povMeme}
              />
            </View>
          );
        } else {
          return (
            <ImageBackground
              imageStyle={styles.backgroundImageContainer}
              resizeMode="cover"
              source={backgroundImage}
              style={styles.backgroundContainer}
            >
              <View style={styles.container}>
                <View style={styles.imageContainer}>
                  <RotatingImages
                    matchPhoto={matchProfilePhoto}
                    selfPhoto={selfPhoto?.[0]?.photoUrl ?? ''}
                  />
                </View>

                <Pressable
                  style={styles.previousButton}
                  onPress={onPressPrev}
                />
                <Pressable
                  style={styles.nextButton}
                  onPress={() => onPressNext(index)}
                />

                <View style={styles.compatibilityContainer}>
                  <StyledText style={compatibilityTextStyles} variant="h4">
                    Compatibility Score
                  </StyledText>
                  <OutlinedText variant="h2">{`${humorScore}%`}</OutlinedText>
                </View>
              </View>
              <ImageBackground
                imageStyle={styles.vectorImageContainer}
                source={bottomSource}
                style={styles.vectorContainer}
              >
                <View style={styles.lowerDodgeContainer}>
                  <Image
                    source={require('@images/match-recommendation-screen/Dodge.webp')}
                    style={styles.dodgeImage}
                  />
                  <StyledText style={styles.dodgeText} variant="h4">
                    {`Swipe to see how you vibe with\n${matchName}`}
                  </StyledText>
                </View>
              </ImageBackground>
              {/* <Show when={!!animationUrl}>
         <Rive
           alignment={Alignment.Center}
           fit={Fit.Cover}
           style={styles.background}
           url={animationUrl}
         />
       </Show> */}

              <ImageListModal
                imageList={povDetails.map((p) => p.contentUrl)}
                isVisible={isModalOpen}
                title={''}
                visibleTileIndex={initialVisibleIndex}
                onClose={closeModal}
              />
            </ImageBackground>
          );
        }
      }}
    />
  );

  // return (
  //
  // );
};

export default HumorMatchCard;
