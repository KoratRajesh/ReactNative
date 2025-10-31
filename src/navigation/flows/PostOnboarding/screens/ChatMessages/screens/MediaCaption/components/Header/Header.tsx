import {
  BackWithShaftIcon,
  CropIcon,
  StyledText,
  TopNavIconButton,
} from '@components';
import { borderRadii, colors, dimensions } from '@foundation';

import { Props } from './types';
import { TouchableOpacity, View } from 'react-native';
import styles from './styles';

const Header = ({ navigateToPrevScreen, toCropper }: Props) => {
  return (
    <View style={styles.header}>
      <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
        <TopNavIconButton
          icon={
            <View
              style={{
                borderWidth: 1,
                borderColor: colors.primary.yaleBlue,
                borderRadius: borderRadii.full,
                padding: dimensions[2],
              }}
            >
              <BackWithShaftIcon
                color={colors.background.white}
                size={dimensions[4]}
              />
            </View>
          }
          onPress={navigateToPrevScreen}
        />
      </View>
      <TouchableOpacity
        style={{ flexDirection: 'row', alignItems: 'center' }}
        onPress={toCropper}
      >
        <CropIcon height={16} width={16} />
        <StyledText
          variant="b1-m"
          style={{
            color: colors.background.tidalGreen,
            marginLeft: dimensions[2],
          }}
        >
          Crop
        </StyledText>
      </TouchableOpacity>
    </View>
  );
};

export default Header;
