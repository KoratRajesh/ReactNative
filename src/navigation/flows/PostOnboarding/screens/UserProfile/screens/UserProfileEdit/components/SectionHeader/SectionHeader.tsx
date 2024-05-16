import { View } from 'react-native';
import { Show, StyledText } from '@components';

import styles from './styles';

import type { Props } from './types';
import { colors } from '@foundation';
import { useFetchInitData } from '@hooks';
import { useMemo } from 'react';

const SectionHeader = ({ heading, subHeading, field }: Props) => {
  const { data: userAppConfig } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });
  const hasRearrangedPhotos = useMemo(() => {
    if (!userAppConfig) return true;
    return userAppConfig.hasRearrangedPhotos;
  }, [userAppConfig]);
  return (
    <View style={styles.wrapper}>
      <StyledText style={styles.heading} variant="h3">
        {heading}
      </StyledText>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <StyledText style={styles.subHeading} variant="b2-m">
          {subHeading}
        </StyledText>
        <Show when={!hasRearrangedPhotos && field === 'photo-gallery'}>
          <NewChip />
        </Show>
      </View>
    </View>
  );
};

export default SectionHeader;

const NewChip = () => {
  return (
    <View style={styles.newChipWrapper}>
      <StyledText
        style={{ color: colors._newColors.common.white }}
        variant="c1-m"
      >
        NEW
      </StyledText>
    </View>
  );
};
