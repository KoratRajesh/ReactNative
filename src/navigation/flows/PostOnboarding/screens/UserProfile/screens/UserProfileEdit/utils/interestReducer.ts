import type { Interest } from '@types';

type KeyType<T extends Interest> = T extends { externalId: infer K }
  ? K
  : never;

type Data<T extends Interest> = { items: Map<KeyType<T>, T> };
type Payload<T extends Interest> =
  | {
      action: 'ADD';
      item: T;
      callback?: (data: Map<KeyType<T>, T>) => void;
    }
  | {
      action: 'REMOVE';
      item: T;
      callback?: (data: Map<KeyType<T>, T>) => void;
    }
  | {
      action: 'INITIALIZE';
      list: T[];
    }
  | {
      action: 'RE_INITIALIZE';
      list: T[];
    }
  | {
      action: 'REPLACE_ALL';
      items: Map<KeyType<T>, T>;
      callback?: (data: Map<KeyType<T>, T>) => void;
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
      return { items: data.items };
    case 'REMOVE':
      if (data.items.has(payload.item.externalId as KeyType<T>)) {
        data.items.delete(payload.item.externalId as KeyType<T>);
        setTimeout(() => {
          if (payload.callback) {
            payload.callback(data.items);
          }
        });

        return { items: data.items };
      }

      return data;
    case 'INITIALIZE':
      if (data.items.size > 0) {
        return data;
      }
      console.log('payload.list.length', payload.list.length);
      payload.list.forEach((item) => {
        data.items.set(item.externalId as KeyType<T>, item);
      });

      return { items: data.items };
    case 'RE_INITIALIZE':
      data.items.clear();
      payload.list.forEach((item) => {
        data.items.set(item.externalId as KeyType<T>, item);
      });

      return { items: data.items };
    case 'REPLACE_ALL':
      setTimeout(() => {
        if (payload.callback) {
          payload.callback(payload.items);
        }
      });

      return { items: payload.items };
  }
};

export default interestReducer;
export { Data as InterestReducerState, Payload as InterestReducerPayload };
