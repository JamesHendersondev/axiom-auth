/** biome-ignore-all lint/suspicious/noEmptyInterface: No properties required by default */
/** biome-ignore-all lint/suspicious/noExplicitAny: Generic constructor type */
export interface Query {}

export type QueryClass<T extends Query> = new (...args: any[]) => T;
