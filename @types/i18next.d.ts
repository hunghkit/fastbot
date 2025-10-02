import * as resources from '../src/translations/resources';
import { defaultNS } from '../src/i18n';

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: typeof defaultNS;
    resources: (typeof resources)['en'];
  }
}
