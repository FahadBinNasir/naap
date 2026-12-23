export type Customer = { id: string; name: string; phone: string; family: string };
export type Fit = {
  id: string;
  customerId: string;
  date: string;
  values: Record<string, number>;
  styles: string[];
  notes: string;
  photos: string[];
};
export type Draft = Fit & { field: number };
export type Order = {
  id: string;
  customerId: string;
  fitId: string;
  due: string;
  qty: number;
  total: number;
  paid: number;
  notes: string;
  status: number;
};
export type Field = { id: string; ur: string; en: string };
export type Data = {
  customers: Customer[];
  fits: Fit[];
  orders: Order[];
  draft?: Draft;
  fields: Field[];
  shop: string;
  owner: string;
  phone: string;
  english: boolean;
  large: boolean;
  dark: boolean;
};
export type Route = {
  screen: string;
  customerId?: string;
  fitId?: string;
  orderId?: string;
  photo?: string;
  transfer?: boolean;
};
export type Props = {
  db: Data;
  route: Route;
  t: (ur: string, en: string) => string;
  readonly: boolean;
  save: (patch: Partial<Data>) => boolean;
  go: (screen: string, args?: Omit<Route, 'screen'>) => void;
  back: () => void;
  start: (customerId: string, fitId?: string) => void;
  notify: (text: string) => void;
};
export const uid = () => Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
export const today = () => {
  const d = new Date();
  return new Date(+d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};
export const fraction = (q: number) => Math.floor(q / 4) + ['', '¼', '½', '¾'][q % 4];
