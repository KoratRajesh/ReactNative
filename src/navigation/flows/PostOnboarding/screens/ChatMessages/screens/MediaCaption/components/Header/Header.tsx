import { BackWithShaftIcon, StyledText, TopNavIconButton } from '@components';
import { borderRadii, colors, dimensions } from '@foundation';

import { Props } from './types';
import { TouchableOpacity, View } from 'react-native';
import styles from './styles';
import Svg, { Path } from 'react-native-svg';
import React from 'react';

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
const CropIcon = React.memo(
  ({ height = 16, width = 16 }: { height: number; width: number }) => {
    return (
      <Svg fill="none" height={height} viewBox="0 0 16 16" width={width}>
        <Path
          d="M4.34074 1.14301L4.2597 10.4937C4.2597 10.8243 4.39106 11.1415 4.62487 11.3753C4.85868 11.6091 5.1758 11.7404 5.50646 11.7404H14.8571"
          stroke="#EBFFAF"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.6"
        />
        <Path
          d="M1.14282 4.34093L10.4935 4.25989C10.8242 4.25989 11.1413 4.39124 11.3751 4.62505C11.6089 4.85887 11.7402 5.17598 11.7402 5.50664V14.8573"
          stroke="#EBFFAF"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.6"
        />
      </Svg>
    );
  }
);
