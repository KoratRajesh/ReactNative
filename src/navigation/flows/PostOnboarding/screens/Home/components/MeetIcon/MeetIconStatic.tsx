import { View } from 'react-native';
import Svg, { ClipPath, Defs, G, Path, Rect } from 'react-native-svg';
import { colors } from '@foundation';

interface MeetIconStaticProps {
  color?: string;
  strokeWidth?: number;
}

const MeetIconStatic = ({
  color = colors.primary.yaleBlue,
  strokeWidth = 1.2,
}: MeetIconStaticProps) => (
  <View style={{ aspectRatio: 1, width: 24 }}>
    <Svg fill="none" height="100%" viewBox="0 0 24 24" width="100%">
      <G clipPath="url(#clip0_7939_6913)">
        <Path
          d="M12.2958 4.64367L5.95123 2.49414L3.17764 8.66535C1.79088 14.4552 9.21019 15.842 10.7356 10.9882L12.2958 4.64367Z"
          fill={colors.common.transparent}
          stroke={color}
          strokeWidth={strokeWidth}
        />
        <Path
          d="M5.22693 13.6152L2.7168 20.9173"
          stroke={color}
          strokeWidth={strokeWidth}
        />
        <Path
          d="M0.894531 20.2773L4.54557 21.5609"
          stroke={color}
          strokeLinecap="round"
          strokeWidth={strokeWidth}
        />
        <Path
          d="M18.5108 2.5587L12.2258 4.87654L13.9494 11.4192C16.5116 16.7932 23.1527 13.2065 21.287 8.47311L18.5108 2.5587Z"
          fill={colors.common.transparent}
          stroke={color}
          strokeWidth={strokeWidth}
        />
        <Path
          d="M18.655 13.9783L21.2945 21.2346"
          stroke={color}
          strokeWidth={strokeWidth}
        />
        <Path
          d="M19.4727 21.8848L23.1187 20.5872"
          stroke={color}
          strokeLinecap="round"
          strokeWidth={strokeWidth}
        />
      </G>
      <Defs>
        <ClipPath id="clip0_7939_6913">
          <Rect fill="white" height={24} width={24} />
        </ClipPath>
      </Defs>
    </Svg>
  </View>
);

export default MeetIconStatic;
