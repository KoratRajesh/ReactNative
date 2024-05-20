import { LocationIcon, Show, StyledText } from '@components';
import { View } from 'react-native';
import { styles } from './styles';
import type { Props } from './types';
import { colors } from '@foundation';

const ProfessionField = ({ location, variant }: Props) => {
  const backgroundStyles = {
    backgroundColor:
      variant === 'blue'
        ? colors._newColors.others.paleBlue
        : colors._newColors.greenShades.matchRecCard,
  };
  return (
    <View style={[styles.wrapper, backgroundStyles]}>
      <Show when={!!location}>
        <View style={styles.profession}>
          <LocationIcon
            color={colors._newColors.primary.yaleBlue}
            fillColor={colors._newColors.others.blueL3}
          />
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
