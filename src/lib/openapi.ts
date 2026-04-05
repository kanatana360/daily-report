import {
  OpenApiGeneratorV3,
  OpenAPIRegistry,
  extendZodWithOpenApi,
} from "@asteasolutions/zod-to-openapi";
import { z } from "zod";

extendZodWithOpenApi(z);

export const registry = new OpenAPIRegistry();

export function generateOpenApiDocument() {
  const generator = new OpenApiGeneratorV3(registry.definitions);
  return generator.generateDocument({
    openapi: "3.0.0",
    info: {
      title: "営業日報システム API",
      version: "1.0.0",
      description: "営業日報システムのREST API仕様書",
    },
    servers: [
      { url: "https://api.example.com/v1", description: "本番環境" },
      { url: "https://stg-api.example.com/v1", description: "ステージング環境" },
      { url: "https://dev-api.example.com/v1", description: "開発環境" },
    ],
  });
}
