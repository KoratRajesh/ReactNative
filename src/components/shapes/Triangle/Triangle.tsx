import { ViewStyle, View } from 'react-native';
import styles from './styles';
import { Props } from './types';
import { Mask, Path, Rect, Svg } from 'react-native-svg';
import { colors, dimensions } from '@foundation';

const Triangle = ({ size, color, position }: Props) => {
  const wrapperStyles: ViewStyle = {
    borderLeftWidth: size,
    borderRightWidth: size,
    borderBottomWidth: size * 2,
    borderBottomColor: color,
  };
  return (
    <View
      style={[
        styles.triangle,
        wrapperStyles,
        position === 'down' ? styles.inverted : null,
      ]}
    />
  );
};
export const RightAngleTriangle = ({size=dimensions[3], color=colors.background.white})=>{
  return <Svg fill="none" height={size} viewBox="0 0 14 14" width={size}>
<Mask fill="black" height="15" id="path-1-outside-1_2974_20489" maskUnits="userSpaceOnUse" width="14" x="0.5" y="-0.799805">
<Rect fill={color} height="15" width="14" x="0.5" y="-0.799805"/>
<Path d="M2.5 1.2002V11.1484L12.0576 3.3291C12.9303 2.61464 12.4249 1.2002 11.2969 1.2002H2.5Z"/>
</Mask>
<Path d="M2.5 1.2002V11.1484L12.0576 3.3291C12.9303 2.61464 12.4249 1.2002 11.2969 1.2002H2.5Z" fill={color}/>
<Path d="M2.5 1.2002H1.3V0.000195265H2.5V1.2002ZM2.5 11.1484L3.25985 12.0772L1.3 13.6806V11.1484H2.5ZM12.0576 3.3291L12.8178 4.25763L12.8175 4.25788L12.0576 3.3291ZM2.5 1.2002H3.7V11.1484H2.5H1.3V1.2002H2.5ZM2.5 11.1484L1.74015 10.2197L11.2978 2.40033L12.0576 3.3291L12.8175 4.25788L3.25985 12.0772L2.5 11.1484ZM12.0576 3.3291L11.2975 2.40057L11.2969 2.4002V1.2002V0.000195265C13.5515 0.000195265 14.5637 2.82832 12.8178 4.25763L12.0576 3.3291ZM11.2969 1.2002V2.4002H2.5V1.2002V0.000195265H11.2969V1.2002Z" fill="#BDD5E5" mask="url(#path-1-outside-1_2974_20489)"/>
<Path d="M2.5 1.2002H0.5V12.6159L2.5 11.1365V1.2002Z" fill={color}/>
</Svg>

}
export default Triangle;
