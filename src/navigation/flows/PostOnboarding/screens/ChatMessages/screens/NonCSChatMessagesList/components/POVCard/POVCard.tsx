import { Dimensions, Pressable, View } from 'react-native';
import { OutlinedText, StyledText } from '@components';

import Carousel from 'react-native-reanimated-carousel';
import CompatibleCategories from './CompatibleCategories';
import FastImage from 'react-native-fast-image';
import LottieView from 'lottie-react-native';
import MemeCarousel from './MemeCarousel';
import { Props } from './types';
import { colors } from '@foundation';
import styles from './styles';
import { useState } from 'react';
import { useUserDetailsQuery } from '@hooks';

const POVCard = ({
  humorScore,
  matchProfilePhoto,
  povDetails,
  version,
  onOpenFullScreen,
}: Props) => {
  const { data: userMedia } = useUserDetailsQuery({
    select: (data) => data.userMedia,
    notifyOnChangeProps: ['data'],
  });

  const [currentIndex, setCurrentIndex] = useState(0);

  const compatibleTagsCard = povDetails.filter(
    (a) => a.cardType === 'compatible_tags'
  )[0];

  const memes = povDetails.filter((a) => a.cardType !== 'compatible_tags');

  const renderItem = ({ index }) => {
    if (index === 0 && version == 2) {
      return <CompatibleCategories card={compatibleTagsCard} />;
    }

    return (
      <MemeCarousel
        memes={memes}
        onPressMeme={(index) => {
          onOpenFullScreen(index);
        }}
      />
    );
  };

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <FastImage
          source={{ uri: !userMedia ? '' : userMedia[0].photoUrl }}
          style={styles.photoAvatar}
        />
        <FastImage
          style={[styles.photoAvatar, { right: 12 }]}
          source={{
            uri: matchProfilePhoto,
          }}
        />
        <OutlinedText>{humorScore} %</OutlinedText>
      </View>
      <StyledText
        variant="b2"
        style={{
          marginVertical: 12,
          color: colors.typography.onyx,
        }}
      >
        {currentIndex === 0 && version === 2
          ? 'Top compatible categories are'
          : 'Top compatible memes are'}
      </StyledText>
      <Carousel
        data={version === 0 ? ['1'] : ['1', '2']}
        height={52}
        renderItem={renderItem}
        vertical={false}
        width={Dimensions.get('screen').width - 40}
        onSnapToItem={(index) => setCurrentIndex(index)}
      />
      <View style={styles.divider} />
      <Pressable
        onPress={() => {
          onOpenFullScreen();
        }}
      >
        <LottieView
          autoPlay
          resizeMode="cover"
          source={require('@lottie/match-recommendation/schmooze-predicts.json')}
          style={styles.lottie}
        />
      </Pressable>
    </View>
  );
};

export default POVCard;
