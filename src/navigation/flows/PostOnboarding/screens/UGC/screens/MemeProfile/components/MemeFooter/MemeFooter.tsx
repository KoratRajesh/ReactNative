import { View } from 'react-native';

import { PinIcon, UserIcon } from '@components';
import { colors } from '@foundation';

const MemeFooter = () => {
  const leftElement = <PinIcon color={colors.white} fillColor={colors.white} />;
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
