import { type CompatServiceDefinition, createChannel, createClientFactory } from 'nice-grpc-web';

const clientFactory = createClientFactory();

export const createAxiomClient = (definition: CompatServiceDefinition, baseUrl: string) => {
  return clientFactory.create(definition, createChannel(baseUrl));
};
