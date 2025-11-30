declare module 'sql.js' {
  export interface Database {
    run(sql: string, params?: any[]): void;
    exec(sql: string): any[];
    prepare(sql: string): Statement;
    close(): void;
    export(): Uint8Array;
    getRowsModified(): number;
  }

  export interface Statement {
    bind(values: any[]): void;
    step(): boolean;
    getAsObject(): any;
    free(): void;
    run(values?: any[]): void;
  }

  export default function initSqlJs(options?: any): Promise<{ Database: new (data?: Uint8Array) => Database }>;
}

