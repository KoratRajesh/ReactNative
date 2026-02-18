import { View } from 'react-native';
import AvatarRow from '../../AvatarRow';
import { ProgressBar, StyledText } from '@components';
import styles from './styles';
import type { Props } from './types';
import { colors } from '@foundation';

const FirstLockedMatchesState = ({
  percentComplete,
  profilePicList,
  showPlusSignAfterPhotos,
  widgetText,
}: Props) => (
  <View style={styles.wrap}>
    <View style={styles.progressBarWrapper}>
      <ProgressBar
        backgroundColor={colors.divider.dividerWhiteDiv}
        progress={percentComplete == 0 ? 10 : percentComplete}
        variant="sm"
      />
    </View>
    <View style={styles.contentWrapper}>
      <StyledText style={styles.infoText} variant="b2-m">
        {widgetText}
      </StyledText>
      <AvatarRow
        isBlurred
        profilePicList={profilePicList ?? []}
        showPlusSignAfterPhotos={showPlusSignAfterPhotos}
      />
    </View>
  </View>
);

export default FirstLockedMatchesState;
