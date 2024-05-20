import { Show, StyledText } from '@components';
import { View } from 'react-native';
import { styles } from './styles';
import type { Props } from './types';
import FastImage from 'react-native-fast-image';
import { colors } from '@foundation';

const ProfessionField = ({ profession, variant }: Props) => {
  const backgroundStyles = {
    backgroundColor:
      variant === 'blue'
        ? colors._newColors.others.paleBlue
        : colors._newColors.greenShades.matchRecCard,
  };

  return (
    <View style={[styles.wrapper, backgroundStyles]}>
      <Show when={!!profession.Work}>
        <>
          <View style={styles.profession}>
            <FastImage
              source={require('@images/common/briefcase.webp')}
              style={styles.fieldIcon}
            />
            <View style={styles.professionTextWrapper}>
              <StyledText style={styles.professionTitle} variant="b1-m">
                Work
              </StyledText>
              <StyledText style={styles.professionText} variant="h4">
                {profession.Work}
              </StyledText>
            </View>
          </View>
          <View style={styles.divider} />
        </>
      </Show>
      <Show when={!!profession.College}>
        <View style={styles.profession}>
          <FastImage
            source={require('@images/common/school.webp')}
            style={styles.fieldIcon}
          />
          <View style={styles.professionTextWrapper}>
            <StyledText style={styles.professionTitle} variant="b1-m">
              College
            </StyledText>
            <StyledText style={styles.professionText} variant="h4">
              {profession.College}
            </StyledText>
          </View>
        </View>
      </Show>
    </View>
  );
};

export default ProfessionField;
