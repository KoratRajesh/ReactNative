import { Pressable, View } from 'react-native';
import { StyledText } from '@components';
import styles from './styles';
import { Props } from './types';
import FastImage from '@d11/react-native-fast-image';

const EmptyFilterData = ({ isForReacted = false, onTapEditFilter }: Props) => {
  return (
    <View style={styles.wrapper}>
      <FastImage
        resizeMode="contain"
        style={styles.catBox}
        source={
          isForReacted
            ? require('@images/UGCFlow/cat-box.webp')
            : require('@images/schmoozed-you-matches-screen/empty_search.webp')
        }
      />
      <StyledText style={styles.titleText}>
        {isForReacted
          ? `You’ve reacted to all matches in this filter. Change filter to to explore more.`
          : `Oh no! Couldn’t find profiles for this filter. Edit filter to see other
        profiles.`}
      </StyledText>
      <Pressable style={styles.buttonWrap} onPress={onTapEditFilter}>
        <StyledText style={styles.buttonText}>Edit filter</StyledText>
      </Pressable>
    </View>
  );
};

export default EmptyFilterData;
