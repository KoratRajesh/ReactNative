import { LocationIcon, Show, StyledText } from '@components';
import { View } from 'react-native';
import { styles } from './styles';
import type { Props } from './types';

const ICON_COLOR = '#1576B8';
const ICON_FILL_COLOR = '#C8E6F9';

const ProfessionField = ({ location }: Props) => {
  return (
    <View style={styles.wrapper}>
      <Show when={!!location}>
        <View style={styles.profession}>
          <LocationIcon color={ICON_COLOR} fillColor={ICON_FILL_COLOR} />
          <View style={styles.professionTextWrapper}>
            <StyledText style={styles.professionTitle} variant="b1-m">
              From
            </StyledText>
            <StyledText style={styles.professionText} variant="h4">
              {location}
            </StyledText>
          </View>
        </View>
      </Show>
    </View>
  );
};

export default ProfessionField;
