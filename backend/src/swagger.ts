import swaggerJSDoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
import { Express } from "express";

export function setupSwagger(app: Express) {
  const swaggerOptions = {
    definition: {
      openapi: "3.0.0",
      info: {
        title: "Tubiera Contribution Hub API",
        version: "1.0.0",
      },
      servers: [{ url: "http://localhost:4000" }],
      components: {
        securitySchemes: {
          bearerAuth: {
            type: "http",
            scheme: "bearer",
            bearerFormat: "JWT",
          },
        },
      },
      security: [{ bearerAuth: [] }],
    },

    // ⛔ WRONG BEFORE
    // apis: [path.join(__dirname, "/interfaces/http/routes/*.ts")],

    // ✅ RIGHT (for ts-node)
    apis: [
      "./src/interfaces/http/routes/*.ts",
      "./src/interfaces/http/routes/**/*.ts"
    ],
  };

  const swaggerSpec = swaggerJSDoc(swaggerOptions);
  app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
}
