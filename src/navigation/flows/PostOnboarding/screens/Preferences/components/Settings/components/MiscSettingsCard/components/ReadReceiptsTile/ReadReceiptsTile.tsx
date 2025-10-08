import { useEffect, useState } from 'react';
import Tile from '../../../Tile';

import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';
import { ReadReceiptIcon } from '@components';

const ReadReceiptsTile = () => {
  const { data } = useUserDetailsQuery({
    select: (data) => data.hasEnabledReadReceipts,
  });

  const { mutateAsync } = useUserDetailsMutation();
  const [isEnabled, setIsEnabled] = useState(false);

  useEffect(() => {
    if (data) setIsEnabled(data);
  }, [data]);

  const onChange = async (val: boolean) => {
    setIsEnabled(val);
    mutateAsync({ hasEnabledReadReceipts: val });
  };

  return (
    <Tile
      description="Turning this off will prevent any matches from activating read receipts in your chatrooms from this moment forward."
      icon={<ReadReceiptIcon />}
      isEnabled={isEnabled}
      title="Send read receipts"
      onChange={onChange}
    />
  );
};

export default ReadReceiptsTile;
