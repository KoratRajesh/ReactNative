import { Show, StyledText } from '@components';
import { View } from 'react-native';
import { styles } from './styles';
import type { Props, FieldProps, DividerProps } from './types';
import FastImage from 'react-native-fast-image';
import { colors } from '@foundation';
export const assetMap = {
  Work: {
    blue: require('@images/common/briefcase.webp'),
    green: require('@images/common/briefcaseGreen.webp'),
  },
  College: {
    blue: require('@images/common/school.webp'),
    green: require('@images/common/schoolGreen.webp'),
  },
  'Languages I know': {
    blue: require('@images/user-profile-edit-screen/language.webp'),
    green: require('@images/match-recommendation-screen/language-green.webp'),
  },
};
const ProfessionField = ({ profession, variant }: Props) => {
  const backgroundStyles = {
    backgroundColor: variant === 'blue' ? colors.paleBlue : colors.darkGreen,
  };

  return (
    <View style={[styles.wrapper, backgroundStyles]}>
      <Show when={!!profession.Work}>
        <>
          <Field
            field="Work"
            value={profession.Work as string}
            variant={variant}
          />
          <Show when={!!profession.College}>
            <Divider variant={variant} />
          </Show>
        </>
      </Show>
      <Show when={!!profession.College}>
        <>
          <Field
            field="College"
            value={profession.College as string}
            variant={variant}
          />
          <Show when={!!profession.Languages}>
            <Divider variant={variant} />
          </Show>
        </>
      </Show>
      <Show when={!!profession.Languages}>
        <Field
          field="Languages I know"
          value={profession.Languages as string}
          variant={variant}
        />
      </Show>
    </View>
  );
};

export default ProfessionField;

const Divider = ({ variant }: DividerProps) => {
  const dividerStyles = {
    backgroundColor: variant === 'blue' ? colors.blueL2 : colors.tidalGreen,
  };

  return <View style={[styles.divider, dividerStyles]} />;
};

const Field = ({ variant, field, value }: FieldProps) => {
  return (
    <View style={styles.profession}>
      <FastImage source={assetMap[field][variant]} style={styles.fieldIcon} />
      <View style={styles.professionTextWrapper}>
        <StyledText style={styles.professionTitle} variant="b1-m">
          {field}
        </StyledText>
        <StyledText style={styles.professionText} variant="h4">
          {value}
        </StyledText>
      </View>
    </View>
  );
};
