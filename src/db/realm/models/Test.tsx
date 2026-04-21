// import { Object, ObjectSchema } from 'realm';

export class Test extends unknown {
  id: number;
  name: string;
  static schema: unknown = {
    name: 'Test',
    properties: {
      id: { type: 'int', indexed: true },
      name: { type: 'string' },
    },
    primaryKey: 'id',
  };
}
