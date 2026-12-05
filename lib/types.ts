import type { Dispatch,SetStateAction } from 'react';
import type { INITIAL_BLOGS,INITIAL_PORTFOLIO,INITIAL_PRODUCTS } from './data';

export type Product = (typeof INITIAL_PRODUCTS)[number];
export type Portfolio = (typeof INITIAL_PORTFOLIO)[number];
export type Blog = (typeof INITIAL_BLOGS)[number];
export type Setter<T> = Dispatch<SetStateAction<T>>;
export type Navigate = (page: string, category?: string) => void;
export type OpenStudio = (product: Product, customColors?: string[]) => void;
export interface Submission {
  id: string;
  status?: 'new' | 'reviewed' | 'closed';
  type: string;
  customerName: string;
  phone: string;
  productName: string;
  colorName: string;
  quantity: number;
  estimatedTotal: number;
  date: string;
  notes: string;
}
export interface WizardData {
  industry: string;
  occasion: string;
  audience: string;
  quantity: number;
  budgetMode: string;
  budgetAmount: number;
  style: string;
  primaryColor: string;
  secondaryColor: string;
  deliveryDate: string;
  notes: string;
}
