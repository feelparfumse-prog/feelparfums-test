import type messages from "@/messages/en.json";
import type { Locale } from "@/config/site";
declare module "next-intl" { interface AppConfig { Locale: Locale; Messages: typeof messages } }
