import { StyledText } from '@components';
import { View } from 'react-native';
import { styles } from './styles';
import FastImage from 'react-native-fast-image';
import { Props } from './types';

const MemeSourceInfoBottomSheet = ({
  handleName,
  platformName,
  platformIcon,
}: Props) => {
  return (
    <View style={styles.wrapper}>
      <FastImage
        resizeMode="cover"
        source={{ uri: platformIcon ?? '' }}
        style={styles.socialMediaIcon}
      />
      <StyledText style={styles.sourceName} variant="h4">
        {handleName}
      </StyledText>
      <StyledText style={styles.sourceInfo} variant="b1-m">
        {`This meme is sourced from ${platformName}`}
      </StyledText>
    </View>
  );
};

export default MemeSourceInfoBottomSheet;
