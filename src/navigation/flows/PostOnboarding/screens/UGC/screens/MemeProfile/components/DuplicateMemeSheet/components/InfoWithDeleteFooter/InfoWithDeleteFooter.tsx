import { View } from 'react-native';
import DeleteButton from '../DeleteButton';
import InfoTip from '../InfoTip';
import { Props } from './types';

const InfoWithDeleteFooter = ({ onPressDelete, text }: Props) => {
  return (
    <View style={{ gap: 24 }}>
      <InfoTip text={text} />
      <DeleteButton onPressDelete={onPressDelete} />
    </View>
  );
};

export default InfoWithDeleteFooter;
