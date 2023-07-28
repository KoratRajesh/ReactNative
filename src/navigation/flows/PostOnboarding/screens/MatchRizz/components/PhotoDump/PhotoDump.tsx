import { View } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import { Image } from 'expo-image';

import { StyledText } from '@components';
import { Props } from './types';
import styles from './styles';
import Compliment from '../Compliment';
import { dimensions } from '@foundation';

const PhotoDump = ({ photos, name }: Props) => {
  return (
    <View style={styles.wrapper}>
      <StyledText variant="h4">{`${name}'s photo dump`}</StyledText>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ paddingLeft: dimensions[11] }}
      >
        <View style={styles.scrollWrapper}>
          {photos.map((photo) => (
            <Image
              key={photo.userMediaId}
              source={photo.photoUrl}
              style={styles.image}
            />
          ))}
        </View>
      </ScrollView>
      <View style={styles.compliment}>
        <Compliment photo={photos[0].photoUrl} />
      </View>
    </View>
  );
};

export default PhotoDump;
