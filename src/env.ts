import { defineEnvVars } from '@sveltejs/kit/env';

// Environment variables consumed through `$app/env/private` (SvelteKit 3).
// All are optional: the Google OAuth routes fall back to sensible
// defaults (or disable the flow) when a value is absent.
export const variables = defineEnvVars({
  GOOGLE_CLIENT_ID: { schema: (value) => value ?? '' },
  GOOGLE_CLIENT_SECRET: { schema: (value) => value ?? '' },
  GOOGLE_REDIRECT_URI: { schema: (value) => value ?? '' }
});
