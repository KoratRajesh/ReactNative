import { Image, View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { colors } from '@foundation';
import { StyledText } from '@components';

import { Props } from './types';
import styles from './styles';
import AvatarList from '../AvatarList';
import PlatformSection from '../PlatformSection';

const RelateCard = ({ memeInfo }: Props) => {
  return (
    <View style={styles.wrapper}>
      <Image
        blurRadius={75}
        resizeMode="cover"
        source={{ uri: memeInfo.uri }}
        style={[styles.image, { position: 'absolute' }]}
      />
      <FastImage
        resizeMode="contain"
        source={{ uri: memeInfo.uri }}
        style={styles.image}
      />
      <View style={styles.innerWrapper}>
        <StyledText style={{ color: colors.blueTypo }} variant="h3">
          Flaunt your vibe and make ‘em laugh?
        </StyledText>
        <View style={{ gap: 12 }}>
          <AvatarList />
          <PlatformSection memeInfo={memeInfo} />
        </View>
      </View>
    </View>
  );
};

export default RelateCard;
