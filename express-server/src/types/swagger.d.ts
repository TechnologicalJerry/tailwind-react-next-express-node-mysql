// Type declarations for swagger modules
declare module 'swagger-jsdoc' {
  import { OpenAPIV3 } from 'openapi-types';

  interface SwaggerDefinition {
    openapi?: string;
    info?: OpenAPIV3.InfoObject;
    servers?: OpenAPIV3.ServerObject[];
    tags?: OpenAPIV3.TagObject[];
    components?: OpenAPIV3.ComponentsObject | any;
    security?: OpenAPIV3.SecurityRequirementObject[];
  }

  interface SwaggerOptions {
    definition: SwaggerDefinition | any;
    apis: string[];
  }

  function swaggerJsdoc(options: SwaggerOptions): OpenAPIV3.Document;
  export = swaggerJsdoc;
}

declare module 'swagger-ui-express' {
  import { RequestHandler } from 'express';
  import { OpenAPIV3 } from 'openapi-types';

  export function serve(handlers: RequestHandler[]): RequestHandler[];
  export function setup(
    swaggerDoc: OpenAPIV3.Document,
    options?: any
  ): RequestHandler[];
}
