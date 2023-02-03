import { Interest } from '@types';

type KeyType<T extends Interest> = T extends { externalId: infer K }
  ? K
  : never;

type Data<T extends Interest> = { items: Map<KeyType<T>, T> };
type Payload<T extends Interest> =
  | {
      action: 'ADD' | 'REMOVE';
      item: T;
    }
  | {
      action: 'REPLACE_ALL';
      items: Map<KeyType<T>, T>;
    };

const interestReducer = <T extends Interest>(
  data: Data<T>,
  payload: Payload<T>
) => {
  switch (payload.action) {
    case 'ADD':
      if (data.items.has(payload.item.externalId as KeyType<T>)) {
        return data;
      }

      data.items.set(payload.item.externalId as KeyType<T>, payload.item);
      return { ...data };
    case 'REMOVE':
      if (data.items.has(payload.item.externalId as KeyType<T>)) {
        data.items.delete(payload.item.externalId as KeyType<T>);
        return { ...data };
      }

      return data;
    case 'REPLACE_ALL':
      return { items: payload.items };
  }
};

export default interestReducer;
