import Svg, { Path, Defs, LinearGradient, Stop } from 'react-native-svg';

const HeartDivider = (props) => {
  return (
    <Svg
      fill="none"
      height={5}
      viewBox="0 0 121 5"
      width={121}
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <Path
        d="M74.284 1.833a.42.42 0 01-.267-.099l-1.695-.627c-.402-.19-.824-.122-.773.44.038.397-.203.286-.509.286H50.278c-.305 0-.521.11-.483-.286.05-.546-.371-.662-.802-.472l-1.692.66a.395.395 0 01-.267.098c-4.206 0-35.694.165-45.616.563 9.943.358 41.433.562 45.642.562.089 0 .19.033.267.099l1.695.645c.376.19.824.09.773-.472-.038-.396.203-.272.508-.272H71.066c.305 0 .547-.096.509.3-.051.546.374.539.747.412l1.72-.613a.395.395 0 01.267-.1c4.196 0 30.498 0 45.483-.561-15.069-.662-41.28-.563-45.508-.563z"
        fill="url(#paint0_linear_507_5960)"
      />
      <Path
        d="M62.37.8c-.1-.112-.22-.202-.351-.264a.981.981 0 00-.83 0 1.086 1.086 0 00-.353.265l-.209.235-.209-.235a1.027 1.027 0 00-.767-.358c-.288 0-.563.13-.767.358-.203.229-.318.54-.318.863 0 .324.115.634.318.863l.21.235 1.533 1.726 1.534-1.726.21-.235c.1-.114.18-.248.235-.396a1.352 1.352 0 000-.934A1.239 1.239 0 0062.37.8z"
        fill="#3C5146"
      />
      <Defs>
        <LinearGradient
          gradientUnits="userSpaceOnUse"
          id="paint0_linear_507_5960"
          x1={120.5}
          x2={0.999995}
          y1={3.49808}
          y2={2.99808}
        >
          <Stop stopColor="#3C5146" stopOpacity={0.58} />
          <Stop offset={0.256494} stopColor="#3C5146" stopOpacity={0.44} />
          <Stop offset={0.501139} stopColor="#3C5146" stopOpacity={0.944875} />
          <Stop offset={0.745031} stopColor="#3C5146" stopOpacity={0.44} />
          <Stop offset={1} stopColor="#3C5146" stopOpacity={0.6} />
        </LinearGradient>
      </Defs>
    </Svg>
  );
};

export default HeartDivider;
