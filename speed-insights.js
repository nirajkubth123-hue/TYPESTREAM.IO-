// Vercel Speed Insights initialization
// This file imports and initializes the Speed Insights tracking for the TypeStream.IO application
import { injectSpeedInsights } from './node_modules/@vercel/speed-insights/dist/index.mjs';

// Initialize Speed Insights with default configuration
injectSpeedInsights({
    debug: false, // Set to true for debugging in development
    sampleRate: 1 // Track 100% of events (default)
});
