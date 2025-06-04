import { View, Pressable } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

import { BaseButton, StyledText } from '@components';

import { Props } from './types';
import styles from './styles';
import { useAppAssets } from '@hooks';

const ModerationModal = ({ onPressOkay }: Props) => {
  const { data: gif } = useAppAssets({
    select: (data) => data.gifs['moderation'],
  });
  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.bgWrapper} onPress={onPressOkay} />
      <View style={styles.innerWrapper}>
        <FastImage source={{ uri: gif }} style={styles.gif} />
        <View style={styles.textWrapper}>
          <StyledText style={styles.text} variant="h3">
            Your meme is in moderation
          </StyledText>
          <StyledText style={styles.text} variant="b2-m">
            This can take a few hours / days depending on traffic.
          </StyledText>
        </View>
        <BaseButton label="Ok, got it" size="lg" onPress={onPressOkay} />
      </View>
    </View>
  );
};

export default ModerationModal;
