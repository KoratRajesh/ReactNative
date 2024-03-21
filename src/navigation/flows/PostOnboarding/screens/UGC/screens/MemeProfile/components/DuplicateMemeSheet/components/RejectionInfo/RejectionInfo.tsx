import { View } from 'react-native';
import { FlatList } from 'react-native-gesture-handler';

import { Chip, StyledText } from '@components';

import styles from './styles';
import { Props } from './types';

const RejectionInfo = ({ rejectedReasons }: Props) => {
  return (
    <View style={styles.memeReasonView}>
      <StyledText style={styles.text} variant="b1-m">
        This meme is not in line with our community guidelines
      </StyledText>
      <View style={styles.concerns}>
        <StyledText variant="b2-m">Following are the concerns:</StyledText>
        <FlatList
          data={rejectedReasons}
          renderItem={({ item }) => (
            <View style={{ marginTop: 4 }}>
              <Chip
                isSelected
                colorScheme="orange"
                icon={<View style={styles.reasonIcon} />}
                iconPosition="left"
                label={item}
                size="sm"
              />
            </View>
          )}
        />
      </View>
    </View>
  );
};

export default RejectionInfo;
