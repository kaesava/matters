declare const tokens: {
  readonly colors: {
    readonly primary: {
      readonly DEFAULT: string;
      readonly hover: string;
      readonly light: string;
    };
    readonly accent: string;
    readonly background: string;
    readonly surface: string;
    readonly text: {
      readonly main: string;
      readonly muted: string;
      readonly mist: string;
    };
    readonly border: {
      readonly DEFAULT: string;
      readonly soft: string;
    };
    readonly state: {
      readonly success: string;
      readonly danger: string;
    };
  };
  readonly radii: {
    readonly sm: string;
    readonly md: string;
    readonly lg: string;
    readonly button: string;
    readonly card: string;
  };
  readonly typography: {
    readonly fonts: {
      readonly sans: string;
      readonly heading: string;
      readonly mono: string;
    };
  };
};

export default tokens;
