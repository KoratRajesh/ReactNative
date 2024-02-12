import { MatchPrefInitWrapper } from '@navigation/flows/Common';

import { Props } from './types';

const MatchPreferencesInit = ({ navigation }: Props) => {
  const onProceed = () => navigation.navigate('MatchPreferences');
  return <MatchPrefInitWrapper onProceed={onProceed} />;
};

export default MatchPreferencesInit;
