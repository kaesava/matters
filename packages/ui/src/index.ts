// Platform separation enforced: apps should import their specific implementations
// e.g. import { Button } from '@matters/ui/web' or '@matters/ui/mobile'
// For now we export tokens
export const tokens = {
  colors: {
    primary: '#0070f3',
    background: '#ffffff',
    text: '#333333',
  },
  spacing: {
    small: 8,
    medium: 16,
    large: 24,
  },
};
