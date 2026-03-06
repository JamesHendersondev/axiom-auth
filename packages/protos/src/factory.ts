import {
  type Client,
  createChannel,
  createClientFactory,
  type ServiceDefinition,
} from 'nice-grpc-web';

const clientFactory = createClientFactory();

export const createAxiomClient = <Service extends ServiceDefinition>(
  definition: Service,
  baseUrl: string,
): Client<Service> => {
  const channel = createChannel(baseUrl);
  return clientFactory.create(definition, channel);
};
