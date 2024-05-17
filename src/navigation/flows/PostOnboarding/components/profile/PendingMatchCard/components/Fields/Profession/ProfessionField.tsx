import { Show, StyledText } from '@components';
import { View } from 'react-native';
import { styles } from './styles';
import type { Props, FieldProps, DividerProps, Fields } from './types';
import FastImage from 'react-native-fast-image';
import { colors } from '@foundation';
import { Fragment, useMemo } from 'react';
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
    backgroundColor:
      variant === 'blue'
        ? colors._newColors.common.white
        : colors._newColors.greenShades.matchRecCard,
  };
  const keys = useMemo(() => {
    const items: string[] = [];
    for (const key in profession) {
      if (profession[key] && profession[key].length > 0) {
        items.push(key);
      }
    }
    return items;
  }, [profession]);
  const renderFields = keys.map((field, index) => {
    return (
      <Fragment key={field}>
        <Field
          field={field as Fields}
          source={assetMap[field] ? assetMap[field][variant] : ''}
          value={profession[field] as string}
        />
        <Show when={index != keys.length - 1}>
          <Divider variant={variant} />
        </Show>
      </Fragment>
    );
  });

  return <View style={[styles.wrapper, backgroundStyles]}>{renderFields}</View>;
};

export default ProfessionField;

const Divider = ({ variant }: DividerProps) => {
  const dividerStyles = {
    backgroundColor:
      variant === 'blue'
        ? colors._newColors.divider.dividerWhiteDiv
        : colors._newColors.background.tidalGreen,
  };

  return <View style={[styles.divider, dividerStyles]} />;
};

const Field = ({ source, field, value }: FieldProps) => {
  return (
    <View style={styles.profession}>
      <FastImage source={source} style={styles.fieldIcon} />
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
