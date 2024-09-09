import { Dimensions, View } from 'react-native';
import { OutlinedText, StyledText } from '@components';

import Carousel from 'react-native-reanimated-carousel';
import CompatibleCategories from './CompatibleCategories';
import FastImage from 'react-native-fast-image';
import LottieView from 'lottie-react-native';
import MemeCarousel from './MemeCarousel';
import { Props } from './types';
import { colors } from '@foundation';
import { useState } from 'react';

// import { useUserDetailsQuery } from '@hooks';

const POVCard = ({
  // variant,
  humorScore,
  // matchName,
  matchProfilePhoto,
  povDetails,
}: // onSnapToItem,
// screen,
// version,
// matchType,
Props) => {
  // const { data: userMedia } = useUserDetailsQuery({
  //   select: (data) => data.userMedia,
  //   notifyOnChangeProps: ['data'],
  // });

  const [currentIndex, setCurrentIndex] = useState(0);

  const compatibleTagsCard = povDetails.filter(
    (a) => a.cardType === 'compatible_tags'
  )[0];

  const memes = povDetails.filter((a) => a.cardType !== 'compatible_tags');
  console.log(povDetails.length);
  const renderItem = ({ index }) => {
    if (index === 0) {
      return <CompatibleCategories card={compatibleTagsCard} />;
    }

    return <MemeCarousel memes={memes} />;
  };

  return (
    <View
      style={{
        borderRadius: 16,
        width: Dimensions.get('screen').width - 40,
        left: 20,
        backgroundColor: colors.common.white,
        justifyContent: 'center',
        alignContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
        paddingBottom: 12,
      }}
    >
      <View
        style={{
          width: '100%',
          backgroundColor: colors.primary.blueShadesBlue_10,
          alignContent: 'center',
          justifyContent: 'center',
          alignItems: 'center',
          paddingVertical: 12,
          flexDirection: 'row',
        }}
      >
        <FastImage
          source={{
            uri: matchProfilePhoto,
          }}
          style={{
            height: 24,
            width: 24,
            borderRadius: 12,
            borderWidth: 1.2,
            borderColor: colors.divider.dividerWhiteDiv,
          }}
        />
        <OutlinedText>{humorScore}</OutlinedText>
      </View>
      <StyledText
        variant="b2"
        style={{
          marginVertical: 12,
          color: colors.typography.onyx,
        }}
      >
        {currentIndex === 0
          ? 'Top compatible categories are'
          : 'Top compatible memes are'}
      </StyledText>
      <Carousel
        data={['1', '2']}
        height={52}
        renderItem={renderItem}
        vertical={false}
        width={Dimensions.get('screen').width - 40}
        onSnapToItem={(index) => setCurrentIndex(index)}
      />
      <View
        style={{
          backgroundColor: colors.divider.dividerWhiteDiv,
          width: '100%',
          height: 1.2,
          marginVertical: 12,
        }}
      />
      <LottieView
        autoPlay
        resizeMode="cover"
        source={require('@lottie/match-recommendation/schmooze-predicts.json')}
        style={{
          height: 14,
          // backgroundColor: colors.red,
          width: 144,
        }}
      />
    </View>
  );
};

export default POVCard;
