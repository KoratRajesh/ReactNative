import { View } from 'react-native';

import { UnpinIcon, UserIcon } from '@components';
import { colors } from '@foundation';

const MemeFooter = () => {
  const leftElement = (
    <UnpinIcon color={colors.white} fillColor={colors.white} />
  );
  const rightElement = <UserIcon color={colors.transparent} />;
  return (
    <View
      style={{
        paddingHorizontal: 4,
        flexDirection: 'row',
        justifyContent: 'space-between',
        flex: 1,
      }}
    >
      {leftElement}
      {rightElement}
    </View>
  );
};

export default MemeFooter;
