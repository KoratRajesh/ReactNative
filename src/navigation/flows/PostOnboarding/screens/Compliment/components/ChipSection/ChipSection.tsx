import { Chip } from '@components';
import { View } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import styles from './styles';
import { Props } from './types';
/**
 * message
 * title
 * key
 * isSelected
 */
const ChipSection = ({ complimentableSections }: Props) => {
  return (
    <View style={styles.chipWrapper}>
      <ScrollView
        horizontal
        contentContainerStyle={{ gap: 12 }}
        showsHorizontalScrollIndicator={false}
      >
        {complimentableSections.map((section) => (
          <Chip key={section} isSelected={false} label={section} />
        ))}
      </ScrollView>
    </View>
  );
};

export default ChipSection;
