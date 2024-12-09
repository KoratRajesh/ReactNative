import Svg, { Circle, Path } from 'react-native-svg';

const ListIcon = (props) => (
  <Svg
    fill="none"
    height={20}
    viewBox="0 0 20 20"
    width={20}
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <Circle
      cx={1}
      cy={1}
      fill="#0F5E92"
      r={1}
      transform="matrix(1 0 0 -1 3.125 6)"
    />
    <Path
      d="M7.125 5H16.875"
      stroke="#0F5E92"
      strokeLinecap="round"
      strokeWidth={1.6}
    />
    <Circle
      cx={1}
      cy={1}
      fill="#0F5E92"
      r={1}
      transform="matrix(1 0 0 -1 3.125 11)"
    />
    <Path
      d="M7.125 10H16.875"
      stroke="#0F5E92"
      strokeLinecap="round"
      strokeWidth={1.6}
    />
    <Circle
      cx={1}
      cy={1}
      fill="#0F5E92"
      r={1}
      transform="matrix(1 0 0 -1 3.125 16)"
    />
    <Path
      d="M7.125 15H13.375"
      stroke="#0F5E92"
      strokeLinecap="round"
      strokeWidth={1.6}
    />
  </Svg>
);
export default ListIcon;
