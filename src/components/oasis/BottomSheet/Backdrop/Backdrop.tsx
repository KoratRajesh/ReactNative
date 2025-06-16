import { BottomSheetBackdrop } from '@gorhom/bottom-sheet';

import styles from './styles';

import type { Props } from './types';

const Backdrop = ({
  opacity = 0.6,
  pressBehaviour = 'close',
  ...props
}: Props) => {
  return (
    <BottomSheetBackdrop
      pressBehavior={pressBehaviour}
      {...props}
      appearsOnIndex={0}
      disappearsOnIndex={-1}
      opacity={opacity}
      style={styles.backdrop}
    />
  );
};

export default Backdrop;
