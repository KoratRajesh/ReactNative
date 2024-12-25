import { borderRadii, colors, dimensions } from '@foundation';
import { View } from 'react-native';

import { PauseAccountTile, ReadReceiptsTile } from './components';
import { Divider } from '@components';

const MiscSettingsCard = () => {
  return (
    <View
      style={{
        backgroundColor: colors.common.white,
        borderRadius: borderRadii.lg,
        gap: dimensions[5],
        paddingHorizontal: dimensions[4],
        paddingVertical: dimensions[6],
        borderWidth: 1.2,
        borderColor: colors.divider.dividerBlueDiv,
      }}
    >
      <PauseAccountTile />
      <Divider color={colors.divider.dividerWhiteDiv} />
      <ReadReceiptsTile />
    </View>
  );
};

export default MiscSettingsCard;
