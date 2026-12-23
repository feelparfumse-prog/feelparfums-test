import { Breadcrumbs } from "./breadcrumbs";
export const PageHead = ({ title, text, href }: { title: string; text?: string; href: string }) => <div className="wrap pt-8 lg:pt-10"><Breadcrumbs items={[{ name: title, href }]} /><h1 className="pt-8 text-h1 lg:pt-14">{title}</h1>{text && <p className="mt-6 max-w-xl text-lg text-stone">{text}</p>}</div>;
