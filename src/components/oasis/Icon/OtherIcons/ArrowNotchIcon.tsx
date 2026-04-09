import * as React from 'react';
import Svg, {
  Path,
  Defs,
  LinearGradient,
  Stop,
  SvgProps,
} from 'react-native-svg';
const ArrowNotchIcon = (props: SvgProps) => (
  <Svg fill="none" height={19} viewBox="0 0 30 19" width={30} {...props}>
    <Path
      d="M0.917542 0H29.2637V16.5018C29.2637 17.5134 28.4436 18.3335 27.4319 18.3335H1.02887C0.286722 18.3335 -0.147264 17.4971 0.280058 16.8903L5.33965 9.7059L0.141239 1.40184C-0.24062 0.791853 0.197887 0 0.917542 0Z"
      fill="url(#paint0_linear_9363_7157)"
    />
    <Defs>
      <LinearGradient
        gradientUnits="userSpaceOnUse"
        id="paint0_linear_9363_7157"
        x1={-0.736328}
        x2={22.5302}
        y1={9.16675}
        y2={9.16675}
      >
        <Stop offset={0.300361} stopColor="#D3E3ED" />
        <Stop offset={1} stopColor="#BDD5E5" />
      </LinearGradient>
    </Defs>
  </Svg>
);
export default React.memo(ArrowNotchIcon);
