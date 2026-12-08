import { aiModel, isAiConfigured } from "../utils/claude";

// Read per request, so adding a key only needs a restart, not a rebuild.
export default defineEventHandler(() => ({
  ai: isAiConfigured(),
  model: isAiConfigured() ? aiModel() : null,
}));
