/** biome-ignore-all lint/suspicious/noEmptyInterface: No properties required by default */
/** biome-ignore-all lint/suspicious/noExplicitAny: Generic constructor type */
export interface Command {}

export type CommandClass<T extends Command> = new (...args: any[]) => T;
