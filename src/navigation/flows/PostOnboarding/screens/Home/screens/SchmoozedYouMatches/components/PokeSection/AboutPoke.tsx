import { StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { borderRadii, colors, dimensions } from '@foundation';
import { useCallback, useRef, useState } from 'react';
import Carousel from 'react-native-reanimated-carousel';
import { Dimensions, View } from 'react-native';
const DATA = [{
  title: "You Schmoozed her",
  subtitle: "You send a Schmooze to someone you like",
  image: "https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/poke/poke-intro-one.webp"
}, {
  title: "She’s yet to Schmooze",
  subtitle: "She has viewed your profile but didn’t Schmooze back yet!",
  image: "https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/poke/poke-intro-two.webp"
},
{
  title: "Poke to stand out",
  subtitle: "Your profile caught her eye. With a Poke, she might say yes!",
  image: "https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/poke/poke-intro-three.webp"
}, {
  title: "Try Poke now",
  subtitle: "We suggest profiles for you to POKE  with a free AI compliment. ",
  image: "https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/poke/poke-intro-four.webp"
}]
const width = Dimensions.get('window').width * 0.75;

const AboutPoke = () => {
  const carouselRef = useRef(null);
  const [selectedIndex, setSelectedIndex] = useState(0)



  const renderItem = useCallback(({ item }: { item: typeof DATA[number] }) => {
    return <View style={{ width: "100%", alignItems: 'center' }}>
      <FastImage
        resizeMode="cover"
        source={{ uri: item.image }}
        style={{
          width: width,
          height: 204,
          borderRadius: borderRadii.sm
        }}
      />
      <StyledText style={{ marginTop: dimensions[2], textAlign:'left',alignSelf:'flex-start' }} variant="h3">{item.title}</StyledText>
      <StyledText style={{ marginTop: dimensions[1],alignSelf:'flex-start',color:colors.typography.onyx}} variant="b2-m">{item.subtitle}</StyledText>
    </View>
  }, [])
  return <View style={{ width: width, alignSelf: 'center', backgroundColor: colors.background.white }}>
    <Carousel
      ref={carouselRef}
      loop
      pagingEnabled
      data={DATA}
      height={284}
      renderItem={renderItem}
      testID={'xxx'}
      width={width}
      onSnapToItem={setSelectedIndex}
    />
    <View style={{ width: "100%", flexDirection: "row", alignItems: "center", marginTop: dimensions[2], justifyContent: 'center' }}>
      {DATA.map((item, index) => {
        return <View
          key={`pagination-${index}`}
          style={{
            width: dimensions[2],
            height: dimensions[2],
            backgroundColor: index === selectedIndex ? colors.primary.yaleBlue : colors.common.black_20,
            borderRadius: borderRadii.full,
            marginRight: index < DATA.length - 1 ? dimensions[1] : 0
          }}
        />
      })}
    </View>
  </View>
}

export default AboutPoke