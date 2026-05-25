import { colors, dimensions } from '@foundation';
import { G, Path, Svg } from 'react-native-svg';
import { View } from 'react-native';
import { memo } from 'react';

export type Props = {
  size?: number;
  color?: string;
  isActive?: boolean;
  isDisabled?: boolean;
  isOpened?: boolean;
};

const ViewOnceIcon = ({
  color = colors.primary.blueShadesBlue_4,
  size = dimensions[4],
  isActive = false,
  isDisabled = false,
  isOpened = false,
}: Props) => {
  const iconColor = isOpened
    ? colors.typography.tDisabled
    : isDisabled
    ? colors.monoVariants.chillGrey_5
    : color;
  return (
    <View
      style={{
        aspectRatio: 1,
        width: size,
        height: size,
        ...(isActive && { backgroundColor: color, borderRadius: size / 2 }),
      }}
    >
      <Svg fill="none" height="100%" viewBox="0 0 20 20" width="100%">
        <G clipPath="url(#clip0_261_3604)">
          <Path
            d="M13.2767 17.9817C16.4889 16.7526 18.771 13.6308 18.771 9.97379C18.771 6.13538 16.2569 2.88658 12.7919 1.79712"
            stroke={iconColor}
            strokeDasharray="2.3 3.5"
            strokeLinecap="round"
            strokeWidth={1.5}
          />
          <Path
            d="M9.68873 1.55235C5.05681 1.55236 1.54663 5.32271 1.54663 9.97369C1.54663 14.6247 5.05681 18.395 9.68873 18.395"
            stroke={iconColor}
            strokeLinecap="round"
            strokeWidth={1.6}
          />
          {!isOpened && (
            <Path
              d="M10.2924 14C9.87788 14 9.59255 13.7147 9.59255 13.3163V8.16958C9.22646 8.71871 8.47276 9.06326 7.81597 9.06326C7.44988 9.06326 7.19685 8.78869 7.19685 8.44415C7.19685 8.12651 7.38528 7.92732 7.69214 7.77658C8.40278 7.56662 9.12956 7.05518 9.44181 6.48991C9.66253 6.25841 9.91018 6 10.287 6C10.75 6 10.9546 6.29071 10.9546 6.7537V13.3163C10.9546 13.7147 10.68 14 10.2924 14Z"
              fill={isActive ? colors.common.white : iconColor}
            />
          )}
        </G>
      </Svg>
    </View>
  );
};

export default memo(ViewOnceIcon);
