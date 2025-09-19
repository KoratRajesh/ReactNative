import { StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { borderRadii, colors, dimensions } from '@foundation';
import { useCallback, useRef, useState } from 'react';
import PagerView from 'react-native-pager-view';
import { Pressable, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useUserDetailsQuery } from '@hooks';
import { WINDOW_WIDTH } from '@gorhom/bottom-sheet';
const DATA_MALE = [
  {
    title: 'You Schmoozed her',
    subtitle: 'You send a Schmooze to someone you like',
    image:
      'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/poke/intro-male-1.webp',
  },
  {
    title: 'She’s yet to Schmooze',
    subtitle: 'She has viewed your profile but didn’t Schmooze back yet!',
    image:
      'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/poke/intro-male-2.webp',
  },
  {
    title: 'Poke to stand out',
    subtitle: 'Your profile caught her eye. With a Poke, she might say yes!',
    image:
      'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/poke/intro-male-3.webp',
  },
  {
    title: 'Try Poke now',
    subtitle:
      'We suggest profiles for you to POKE  with a free AI compliment. ',
    image:
      'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/poke/intro-male-4.webp',
  },
];
const DATA_FEMALE = [
  {
    title: 'You Schmoozed him',
    subtitle: 'You send a Schmooze to someone you like',
    image:
      'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/poke/intro-female-1.webp',
  },
  {
    title: 'He’s yet to Schmooze',
    subtitle: 'He has viewed your profile but didn’t Schmooze back yet!',
    image:
      'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/poke/intro-female-2.webp',
  },
  {
    title: 'Poke to stand out',
    subtitle: 'Your profile caught his eye. With a Poke, he might say yes!',
    image:
      'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/poke/intro-female-3.webp',
  },
  {
    title: 'Try Poke now',
    subtitle:
      'We suggest profiles for you to POKE  with a free AI compliment. ',
    image:
      'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/poke/intro-female-4.webp',
  },
];
const DATA_NON_BINARY = [
  {
    title: 'You Schmoozed them',
    subtitle: 'You send a Schmooze to someone you like',
    image:
      'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/poke/intro-female-1.webp',
  },
  {
    title: 'They yet to Schmooze',
    subtitle: 'She has viewed your profile but didn’t Schmooze back yet!',
    image:
      'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/poke/intro-female-2.webp',
  },
  {
    title: 'Poke to stand out',
    subtitle: 'Your profile caught there eye. With a Poke, they might say yes!',
    image:
      'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/poke/intro-female-3.webp',
  },
  {
    title: 'Try Poke now',
    subtitle:
      'We suggest profiles for you to POKE  with a free AI compliment. ',
    image:
      'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/poke/intro-female-4.webp',
  },
];

const AboutPoke = () => {
  const { data: userData } = useUserDetailsQuery();
  const DATA =
    userData?.gender === 'Male'
      ? DATA_MALE
      : userData?.gender === 'Female'
      ? DATA_FEMALE
      : DATA_NON_BINARY;
  const pagerRef = useRef<PagerView>(null);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const renderItem = useCallback(({ item }: { item: typeof DATA[number] }) => {
    return (
      <Pressable
        style={{
          width: '100%',
          alignItems: 'center',
          paddingHorizontal: 10,
          overflow: 'hidden',
        }}
      >
        <LinearGradient
          colors={['#DEEDF7', '#E4F1F3', '#EAF3CD']}
          end={{ x: 0.5, y: 1 }}
          locations={[0, 0.5194, 1]}
          start={{ x: 0.5, y: 0 }}
          style={{
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: borderRadii.sm,
            overflow: 'hidden',
            width: '100%',
          }}
        >
          <FastImage
            resizeMode="cover"
            source={{ uri: item.image }}
            style={{
              width: '100%',
              aspectRatio: 295 / 204,
              borderRadius: borderRadii.sm,
            }}
          />
        </LinearGradient>
        <StyledText
          allowFontScaling={false}
          numberOfLines={1}
          variant="h2"
          style={{
            marginTop: dimensions[3],
            textAlign: 'left',
            alignSelf: 'flex-start',
          }}
        >
          {item.title}
        </StyledText>
        <StyledText
          numberOfLines={2}
          style={{
            marginTop: dimensions[1],
            alignSelf: 'flex-start',
            color: colors.typography.onyx,
          }}
        >
          {item.subtitle}
        </StyledText>
      </Pressable>
    );
  }, []);
  return (
    <Pressable
      style={{
        alignSelf: 'center',
        backgroundColor: colors.background.white,
        gap: dimensions[5],
      }}
    >
      <PagerView
        ref={pagerRef}
        initialPage={0}
        testID={'xxx'}
        style={{
          alignSelf: 'center',
          aspectRatio: 351 / 335,
          width: WINDOW_WIDTH - dimensions[24],
        }}
        onPageSelected={(e) => setSelectedIndex(e.nativeEvent.position)}
      >
        {DATA.map((item) => (
          <View
            key={`pager-item-${item.title.replace(/\s+/g, '-').toLowerCase()}`}
            style={{
              flex: 1,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {renderItem({ item })}
          </View>
        ))}
      </PagerView>
      <View
        style={{
          width: '100%',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {DATA?.length > 1 && (
          <View
            style={{
              alignContent: 'center',
              alignItems: 'center',
              flexDirection: 'row',
              gap: 4,
              justifyContent: 'center',
            }}
          >
            {DATA.map((item, i) => (
              <View
                key={`dot-${item.title.replace(/\s+/g, '-').toLowerCase()}`}
                style={{
                  aspectRatio: 1,
                  borderRadius: 5,
                  overflow: 'hidden',
                  backgroundColor:
                    i === selectedIndex
                      ? colors.primary.yaleBlue
                      : colors.typography.vampireBlack,
                  opacity: i === selectedIndex ? 1 : 0.2,
                  width: i === selectedIndex ? 6 : 4,
                }}
              />
            ))}
          </View>
        )}
      </View>
    </Pressable>
  );
};

export default AboutPoke;
