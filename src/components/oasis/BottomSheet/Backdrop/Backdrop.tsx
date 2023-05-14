import {
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
} from '@gorhom/bottom-sheet';

import styles from './styles';
interface Props extends BottomSheetBackdropProps {
  opacity?: number;
}
const Backdrop = ({ opacity, ...props }: Props) => {
  return (
    <BottomSheetBackdrop
      {...props}
      appearsOnIndex={0}
      disappearsOnIndex={-1}
      opacity={opacity}
      style={styles.backdrop}
    />
  );
};

export default Backdrop;
