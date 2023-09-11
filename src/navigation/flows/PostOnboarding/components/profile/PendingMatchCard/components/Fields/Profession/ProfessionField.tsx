import { Show, StyledText } from '@components';
import { View } from 'react-native';
import { styles } from './styles';
import type { Props } from './types';
import FastImage from 'react-native-fast-image';
import { colors } from '@foundation';
// yo
const ProfessionField = ({ profession, variant }: Props) => {
  const backgroundStyles = {
    backgroundColor: variant === 'blue' ? colors.paleBlue : colors.darkGreen,
  };

  const dividerStyles = {
    backgroundColor: variant === 'blue' ? colors.blueL2 : colors.tidalGreen,
  };

  return (
    <View style={[styles.wrapper, backgroundStyles]}>
      <Show when={!!profession.Work}>
        <>
          <View style={styles.profession}>
            <FastImage
              style={styles.fieldIcon}
              source={
                variant === 'blue'
                  ? require('@images/common/briefcase.webp')
                  : require('@images/common/briefcaseGreen.webp')
              }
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
          <Show when={!!profession.College}>
            <View style={[styles.divider, dividerStyles]} />
          </Show>
        </>
      </Show>
      <Show when={!!profession.College}>
        <View style={styles.profession}>
          <FastImage
            style={styles.fieldIcon}
            source={
              variant === 'blue'
                ? require('@images/common/school.webp')
                : require('@images/common/schoolGreen.webp')
            }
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
