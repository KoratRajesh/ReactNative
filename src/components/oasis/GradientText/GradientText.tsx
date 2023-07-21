import { LinearGradient } from 'expo-linear-gradient';
import StyledText, { StyledTextProps } from '../StyledText';
import MaskedView from '@react-native-masked-view/masked-view';
import { ViewProps } from 'react-native';
interface GradientTextProps extends StyledTextProps {
  maskProps?: ViewProps; // Optional additional props for the MaskedView
  colors?: string[];
}
const DEFAULT_COLOR = ['#3D5200', '#7CA300'];

const GradientText: React.FC<GradientTextProps> = ({
  maskProps,
  colors = DEFAULT_COLOR,
  ...textProps
}) => {
  return (
    <MaskedView maskElement={<StyledText {...textProps} />} {...maskProps}>
      <LinearGradient colors={colors} end={[0, 1]} start={[0, 0]}>
        <StyledText {...textProps} style={{ opacity: 0 }} />
      </LinearGradient>
    </MaskedView>
  );
};

export default GradientText;
