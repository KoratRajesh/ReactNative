import { BaseButton, LinkText, ScreenFrame, StyledText } from '@components';
import { View } from 'react-native';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, dimensions } from '@foundation';
import FastImage from 'react-native-fast-image';
// import Carousel, { ICarouselInstance } from 'react-native-reanimated-carousel';
// import { Pagination } from './components';
// import { useRef, useState } from 'react';
import { Wave } from '@components/oasis/WavyTopContainer/components';
import Constants from 'expo-constants';
import type { Props } from './types';
import { useQueryClient } from '@providers';
import { useEffect } from 'react';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { useRealm } from '@realm/react';
import { useAppAssets } from '@hooks';

const TNC_URL: string = Constants.expoConfig?.extra?.termsAndConditionsUrl;
const PP_URL: string = Constants.expoConfig?.extra?.privacyPolicyUrl;
// const fueData = [
//   {
//     title: 'Memes are uploaded by\nSchmooze',
//     imgSrc: require('@images/schmoozed-you-matches-screen/memesFrog.webp'),
//   },
//   {
//     title: 'Swipe memes left or right\nto react',
//     imgSrc: require('@images/fue-screen/SwipeMemes.webp'),
//   },
//   {
//     title: 'Our algorithm will\nrecommend profiles',
//     imgSrc: require('@images/fue-screen/LoveComputer.webp'),
//   },
//   {
//     title: 'When you both\nSchmooze, it’s a match!',
//     imgSrc: require('@images/fue-screen/SchmoozeBadge.webp'),
//   },
// ];

// const screenWidth = Dimensions.get('screen').width;

const FUEScreen = ({ navigation }: Props) => {
  const { data: flyingDodge } = useAppAssets({
    select: (data) => data.other.flyingDodge,
  });
  // const [index, setIndex] = useState(0);

  const { top } = useSafeAreaInsets();
  const wrapperStyles = {
    paddingTop: Math.max(top, dimensions[20]),
  };
  // const carouselRef = useRef<ICarouselInstance>(null);

  const onContinue = () => {
    navigation.navigate('PhoneNumber');
  };
  const client = useQueryClient();
  const realm = useRealm();

  const resetDatabase = async () => {
    client.removeQueries();
    realm.write(() => {
      realm.deleteAll();
    });

    // const collection = database.get('messages');
    // await database.write(async () => {
    //   const allRecords = await collection.query().fetch();

    //   const deleted = allRecords.map((message) =>
    //     message.prepareDestroyPermanently()
    //   );
    //   await database.batch(deleted);
    // });

    // const chatCollection = database.get('chatrooms');
    // await database.write(async () => {
    //   const allRecords = await chatCollection.query().fetch();

    //   const deleted = allRecords.map((message) =>
    //     message.prepareDestroyPermanently()
    //   );
    //   await database.batch(deleted);
    // });
  };

  useEffect(() => {
    resetDatabase();
    primitiveStorage.set(
      MetaInfoStorageKeys.SessionStartTime,
      new Date().getTime()
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <ScreenFrame screenName="Landing Page">
      <View style={[styles.wrapper, wrapperStyles]}>
        <View style={styles.titleContainer}>
          <FastImage
            source={require('@images/fue-screen/logo-new.webp')}
            style={{ height: 72, width: 220 }}
          />
        </View>
        {/* <FastImage
          source={require('@images/fue-screen/BG_CIRCLE.webp')}
          style={styles.backgroundCircles}
        />
        <View style={{ bottom: screenWidth - 200 / 2 + 20 }}>
          <Carousel
            ref={carouselRef}
            pagingEnabled
            data={fueData}
            height={screenWidth - 200 / 2}
            scrollAnimationDuration={500}
            vertical={false}
            width={screenWidth}
            renderItem={({ item }) => (
              <FastImage
                resizeMode="contain"
                source={item.imgSrc}
                style={{ width: 286, height: 200, alignSelf: 'center' }}
              />
            )}
            onProgressChange={(_, absoluteProgress: number) => {
              if (
                carouselRef.current &&
                (absoluteProgress > 0.5 ||
                  carouselRef.current?.getCurrentIndex() === 0)
              ) {
                setIndex(carouselRef.current.getCurrentIndex());
              }
            }}
          />
          <View style={styles.metaTextContainer}>
            <StyledText style={{ textAlign: 'center' }} variant="h3">
              {fueData[index].title}
            </StyledText>
            <View style={styles.paginationContainer}>
              {Array.from({ length: fueData.length }, (_, k) => k).map(
                (num, i) => (
                  <Pagination
                    key={num}
                    backgroundColor={colors.greenAccent}
                    currentIndex={index}
                    index={i}
                  />
                )
              )}
            </View>
          </View>
        </View> */}
        <FastImage
          resizeMode="contain"
          source={{ uri: flyingDodge }}
          style={{
            width: '100%',
            height: '40%',
            alignSelf: 'center',
            marginTop: 20,
            top: '40%',
            position: 'absolute',
          }}
        />
      </View>
      <View style={styles.wave}>
        <Wave color={colors.coolMint3} />
        <View style={[styles.gapFill, { backgroundColor: colors.coolMint3 }]} />
      </View>
      <View style={styles.footer}>
        <BaseButton label="Get Started" onPress={onContinue} />
        <StyledText style={{ textAlign: 'center' }} variant="b2-m">
          By clicking you accept our{' '}
          <LinkText
            style={{ textDecorationLine: 'underline' }}
            url={TNC_URL}
            variant="b2-m"
          >
            Terms
          </LinkText>
          {` & `}
          <LinkText
            style={{ textDecorationLine: 'underline' }}
            url={PP_URL}
            variant="b2-m"
          >
            Privacy policy
          </LinkText>
        </StyledText>
      </View>
    </ScreenFrame>
  );
};

export default FUEScreen;
