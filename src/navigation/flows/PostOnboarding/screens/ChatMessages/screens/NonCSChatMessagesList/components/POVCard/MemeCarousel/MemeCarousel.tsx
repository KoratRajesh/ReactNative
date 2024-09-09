import { FlatList, View } from 'react-native';

import FastImage from 'react-native-fast-image';
// import { StyledText } from '@components';
import { colors } from '@foundation';

const MemeCarousel = ({ memes }) => {
  console.log(
    'memes',
    memes.map((a) => a.contentUrl)
  );
  const renderMeme = ({ item }) => {
    // if (item.contentType === 'image')
    return (
      <FastImage
        source={{
          uri: item.contentUrl,
        }}
        style={{
          height: 52,
          width: 52,
          marginRight: 8,
          borderRadius: 8,
          backgroundColor: colors.red,
        }}
      />
    );
  };

  return (
    <View
      style={{
        width: '100%',
        justifyContent: 'center',
        alignContent: 'center',
        alignItems: 'center',
      }}
    >
      <FlatList
        horizontal
        data={memes}
        renderItem={renderMeme}
        scrollEnabled={false}
      />
    </View>
  );
};

export default MemeCarousel;
