import { Show, StyledText } from '@components';
import { View } from 'react-native';
import { styles } from './styles';
import type { Props } from './types';
import { Image } from 'expo-image';

const ProfessionField = ({ profession }: Props) => {
  return (
    <View style={styles.wrapper}>
      <Show when={!!profession.Work}>
        <>
          <View style={styles.profession}>
            <Image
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
          <Image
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
