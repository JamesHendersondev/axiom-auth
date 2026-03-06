import {
  type Client,
  createChannel,
  createClientFactory,
  type ServiceDefinition,
} from 'nice-grpc-web';

const clientFactory = createClientFactory();

interface TsProtoMethodDefinition {
  readonly name: string;
  readonly requestType: object;
  readonly requestStream: boolean;
  readonly responseType: object;
  readonly responseStream: boolean;
  readonly options: object;
}

interface TsProtoServiceDefinition {
  readonly [method: string]: TsProtoMethodDefinition;
}

export const createAxiomClient = <T extends TsProtoServiceDefinition>(
  definition: { methods: T },
  baseUrl: string,
): Client<T & ServiceDefinition> => {
  const channel = createChannel(baseUrl);
  return clientFactory.create(
    definition.methods as unknown as ServiceDefinition,
    channel,
  ) as Client<T & ServiceDefinition>;
};
