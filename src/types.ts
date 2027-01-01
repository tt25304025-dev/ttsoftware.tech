export type AppEnv = {
  Bindings: {
    APP_ENV: 'local' | 'staging' | 'production';
    APP_ORIGIN?: string;
    DEMO_ORIGIN?: string;
    ACCESS_TEAM?: string;
    ACCESS_AUDIENCE?: string;
    LOCAL_ADMIN_TOKEN?: string;
    DB: D1Database;
    MEDIA?: R2Bucket;
    ASSETS: Fetcher;
    EMAIL_MODE?: 'resend' | 'disabled';
    EMAIL_FROM?: string;
    EMAIL_API_KEY?: string;
    EMAIL_NOTIFY_TO?: string;
  };
  Variables: { requestId: string; admin: string; nonce: string };
};

export type Bindings = AppEnv['Bindings'];
