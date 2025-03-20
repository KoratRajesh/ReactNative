import { ClipPath, Defs, G, Path, Rect } from 'react-native-svg';
import Svg from 'react-native-svg';
import { colors } from '@foundation';

const CallIcon = ({
  color = colors.primary.yaleBlue,
  strokeWidth = 1.4,
}: {
  color?: string;
  strokeWidth?: number;
}) => {
  return (
    <Svg fill="none" height={16} viewBox="0 0 16 16" width={16}>
      <G clipPath="url(#clip0_1910_7)">
        <Path
          d="M3 7.03271C3.00001 0.479538 13 0.392278 13 7.03274V10.1781"
          stroke={color}
          strokeWidth={strokeWidth}
        />
        <Path
          d="M2.93408 7.03208V10.527C3.02146 11.2843 3.47747 13.0292 6.18513 13.0292"
          stroke={color}
          strokeWidth={strokeWidth}
        />
        <Rect
          height={2.09697}
          rx={1.04849}
          stroke={color}
          strokeWidth={strokeWidth}
          width={3.14544}
          x={6.18506}
          y={11.869}
        />
        <Path
          d="M3 10.1182V7.12046H1.67374C1.19118 7.12046 0.8 7.51164 0.8 7.9942V9.24451C0.8 9.72706 1.19118 10.1182 1.67374 10.1182H3Z"
          stroke={color}
          strokeWidth={strokeWidth}
        />
        <Path
          d="M13 10.0883V7.09055H14.3263C14.8088 7.09055 15.2 7.48174 15.2 7.96429V9.2146C15.2 9.69715 14.8088 10.0883 14.3263 10.0883H13Z"
          stroke={color}
          strokeWidth={strokeWidth}
        />
      </G>
      <Defs>
        <ClipPath id="clip0_1910_7">
          <Rect fill="white" height={15.9998} width={15.9998} />
        </ClipPath>
      </Defs>
    </Svg>
  );
};

export default CallIcon;
