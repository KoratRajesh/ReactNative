import { ScreenFrame } from '@components';
import { ComplimentSheet } from '../../components/match';
import { colors } from '@foundation';

const RizzPro = ({ route }) => {
  console.log({ po: route.params });
  return (
    <ScreenFrame colors={[colors.white, colors.white]}>
      <ComplimentSheet
        closeModal={() => console.log('opop')}
        index={route.params.index}
        section="ARTISTS"
      />
    </ScreenFrame>
  );
};

export default RizzPro;
