import { Show, StyledText } from '@components';
import { View } from 'react-native';
import { styles } from './styles';
import type { Props, FieldProps, DividerProps, Fields } from './types';
import FastImage from '@d11/react-native-fast-image';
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

const ProfessionField = ({ profession, variant, likeSectionButton }: Props) => {
  const backgroundStyles = {
    backgroundColor:
      variant === 'blue'
        ? colors.common.white
        : colors.greenShades.matchRecCard,
  };
  const keys = useMemo(() => {
    const items: string[] = [];
    if (!profession.Work?.length && !profession.College?.length) {
      if (profession.occupationalStatus === 'studying') {
        items.push('Currently studying');
      } else if (profession.occupationalStatus === 'working') {
        items.push('Currently working');
      }
    }
    for (const key in profession) {
      if (key === 'occupationalStatus') continue;
      if (profession[key] && profession[key].length > 0) {
        items.push(key);
      }
    }
    return items;
  }, [profession]);
  const renderFields = keys.map((key, index) => {
    const isOccupationalStatus = key.startsWith('Currently');
    const field = isOccupationalStatus
      ? key.includes('studying')
        ? 'College'
        : 'Work'
      : (key as Fields);
    const value = isOccupationalStatus ? key : (profession[field] as string);
    const source = assetMap[field] ? assetMap[field][variant] : '';
    return (
      <Fragment key={key}>
        <Field
          field={isOccupationalStatus ? undefined : field}
          likeSectionButton={likeSectionButton}
          source={source}
          value={value}
        />
        <Show when={index !== keys.length - 1}>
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
        ? colors.divider.dividerWhiteDiv
        : colors.background.tidalGreen,
  };

  return <View style={[styles.divider, dividerStyles]} />;
};

const Field = ({ source, field, value, likeSectionButton }: FieldProps) => {
  return (
    <View style={styles.topWrapper}>
      <View style={styles.profession}>
        <FastImage source={source} style={styles.fieldIcon} />
        <View style={styles.professionTextWrapper}>
          <Show when={!!field}>
            <StyledText style={styles.professionTitle} variant="b1-m">
              {field}
            </StyledText>
          </Show>
          <StyledText
            style={styles.professionText}
            variant={field ? 'h4' : 'b1-m'}
          >
            {value}
          </StyledText>
        </View>
      </View>
      <Show when={!!likeSectionButton}>
        <View>{likeSectionButton?.(field ?? '')}</View>
      </Show>
    </View>
  );
};
