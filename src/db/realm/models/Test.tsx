import { Object, ObjectSchema } from 'realm';

export class Test extends Object<Test> {
  id: number;
  name: string;
  static schema: ObjectSchema = {
    name: 'Test',
    properties: {
      id: { type: 'int', indexed: true },
      name: { type: 'string' },
    },
    primaryKey: 'id',
  };
}
