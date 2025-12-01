import app from "./app";
import { setupSwagger } from "./swagger";

const PORT = process.env.PORT || 4000;

// Initialize Swagger BEFORE server starts
setupSwagger(app);

app.listen(PORT, () => {
  console.log(`🚀 Backend running on port ${PORT}`);
  console.log(`📄 Swagger docs: http://localhost:${PORT}/api-docs`);
});
