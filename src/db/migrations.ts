import {
  addColumns,
  schemaMigrations,
} from '@nozbe/watermelondb/Schema/migrations';

export default schemaMigrations({
  migrations: [
    {
      toVersion: 2,
      steps: [
        addColumns({
          table: 'chatrooms',
          columns: [{ name: 'is_deleted', type: 'boolean', isOptional: true }],
        }),
      ],
    },
  ],
});
