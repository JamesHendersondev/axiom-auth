/** biome-ignore-all lint/style/useNamingConvention: Types */
export type SendEmailOptions = {
  to: string;
  subject: string;
  html: string;
  text?: string;
  from: string;
};

export interface IEmailProvider {
  send(options: SendEmailOptions): Promise<void>;
}
