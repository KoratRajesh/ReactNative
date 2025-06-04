import { BaseButton, LinkText, ScreenFrame, StyledText } from '@components';
import { Dimensions, View } from 'react-native';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';

import FastImage from '@d11/react-native-fast-image';
// import Carousel, { ICarouselInstance } from 'react-native-reanimated-carousel';
// import { Pagination } from './components';
// import { useRef, useState } from 'react';
import type { Props } from './types';
import { dimensions } from '@foundation';
import styles from './styles';
import { useEffect } from 'react';
import { useQueryClient } from '@providers';
import { useRealm } from '@realm/react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AnalyticsManager, EventEnum } from '@managers';

const screenWidth = Dimensions.get('screen').width;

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
  // const [index, setIndex] = useState(0);

  const { top } = useSafeAreaInsets();
  const wrapperStyles = {
    paddingTop: Math.max(top, dimensions[20]),
  };
  // const carouselRef = useRef<ICarouselInstance>(null);

  const onContinue = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.PreLogin,
      eventName: 'Get started button',
    });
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
    AnalyticsManager.logEvent({
      eventType: EventEnum.PreLogin,
      eventName: 'App opened',
    });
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
        <FastImage
          resizeMode="contain"
          source={require('@images/fue-screen/dodge-fue.webp')}
          style={{
            width: screenWidth - 2 * 60,
            aspectRatio: 1,
          }}
        />
      </View>
      <View style={styles.footer}>
        <BaseButton label="Get Started" onPress={onContinue} />
        <StyledText style={{ textAlign: 'center' }} variant="b2-m">
          By clicking you accept our{' '}
          <LinkText
            style={{ textDecorationLine: 'underline' }}
            url={'https://terms-of-use.schmooze.tech/'}
            variant="b2-m"
          >
            Terms
          </LinkText>
          {` & `}
          <LinkText
            style={{ textDecorationLine: 'underline' }}
            url={'https://privacy-policy.schmooze.tech'}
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
