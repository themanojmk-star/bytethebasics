declare module "node:sqlite" {
  export interface StatementResultingChanges {
    changes: number | bigint;
    lastInsertRowid: number | bigint;
  }

  export class StatementSync {
    run(...params: Array<string | number | bigint | Uint8Array | null>): StatementResultingChanges;
    get(...params: Array<string | number | bigint | Uint8Array | null>): Record<string, unknown> | undefined;
    all(...params: Array<string | number | bigint | Uint8Array | null>): Array<Record<string, unknown>>;
  }

  export class DatabaseSync {
    constructor(location: string, options?: { open?: boolean; readOnly?: boolean; enableForeignKeyConstraints?: boolean });
    exec(sql: string): void;
    prepare(sql: string): StatementSync;
    close(): void;
  }
}
