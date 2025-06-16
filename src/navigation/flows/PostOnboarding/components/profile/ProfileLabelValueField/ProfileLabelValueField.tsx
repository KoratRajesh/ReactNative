import { View } from 'react-native';

import { Show, StyledText } from '@components';

import styles from './styles';

import type { Props } from './types';

const ProfileLabelValueField = ({ icon, title, subTitle }: Props) => {
  return (
    <View style={styles.wrapper}>
      <View style={styles.iconWrapper}>{icon}</View>
      <View style={styles.contentWrapper}>
        <StyledText style={styles.title} variant="h4">
          {title}
        </StyledText>
        <Show when={!!subTitle}>
          <StyledText style={styles.subTitle} variant="b2-m">
            {subTitle}
          </StyledText>
        </Show>
      </View>
    </View>
  );
};

export default ProfileLabelValueField;
