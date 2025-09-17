import { StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { borderRadii, colors, dimensions } from '@foundation';
import { useCallback, useRef, useState } from 'react';
import Carousel from 'react-native-reanimated-carousel';
import { Dimensions, Pressable, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
const DATA = [
  {
    title: 'You Schmoozed her',
    subtitle: 'You send a Schmooze to someone you like',
    image:
      'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/poke/poke-intro-one.webp',
  },
  {
    title: 'She’s yet to Schmooze',
    subtitle: 'She has viewed your profile but didn’t Schmooze back yet!',
    image:
      'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/poke/poke-intro-two.webp',
  },
  {
    title: 'Poke to stand out',
    subtitle: 'Your profile caught her eye. With a Poke, she might say yes!',
    image:
      'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/poke/poke-intro-three.webp',
  },
  {
    title: 'Try Poke now',
    subtitle:
      'We suggest profiles for you to POKE  with a free AI compliment. ',
    image:
      'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/poke/poke-intro-four.webp',
  },
];
const width = Dimensions.get('window').width * 0.75;
const AboutPoke = () => {
  const carouselRef = useRef(null);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const renderItem = useCallback(({ item }: { item: typeof DATA[number] }) => {
    return (
      <Pressable style={{ width: '100%', alignItems: 'center' }}>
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
              width: 281,
              height: 230,
            }}
          />
        </LinearGradient>
        <StyledText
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
          variant="b1-m"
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
      style={{ alignSelf: 'center', backgroundColor: colors.background.white }}
    >
      <Carousel
        ref={carouselRef}
        pagingEnabled
        data={DATA}
        height={310}
        loop={false}
        renderItem={renderItem}
        testID={'xxx'}
        width={width}
        onSnapToItem={setSelectedIndex}
      />
      <View
        style={{
          width: '100%',
          flexDirection: 'row',
          alignItems: 'center',
          marginTop: dimensions[5],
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
                key={item}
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
