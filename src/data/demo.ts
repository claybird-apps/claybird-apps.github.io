/**
 * Made-up sample data for the interactive previews. No real person, business, account, sender ID or message
 * is used: the banks, shops and couriers here do not exist.
 */

export type AppTab = 'inbox' | 'finance' | 'services' | 'offers'
/** The kind of a message, shown as one word in its colour. Services use the finer kind, as the app does. */
export type Kind = 'Personal' | 'OTP' | 'Finance' | 'Bills' | 'Orders' | 'Travel' | 'Bookings' | 'Offers'

export interface DemoMessage {
  id: string
  sender: string
  preview: string
  time: string
  kind: Kind
  otp?: string
  unread?: number
  /** Chips under a bill: what is owed and when. */
  amount?: string
  due?: string
}

export const inboxMessages: DemoMessage[] = [
  { id: 'm1', sender: 'Amma', preview: 'Reached home safely. Call me when you are free.', time: '9:38 AM', kind: 'Personal', unread: 1 },
  { id: 'm2', sender: 'Acme Bank', preview: '482913 is your OTP to add a payee in Acme NetBanking. Do not share it.', time: '9:36 AM', kind: 'OTP', otp: '482913', unread: 1 },
  { id: 'm3', sender: 'Demo Bank', preview: 'Rs 349.00 paid to Sample Kitchen from A/c XX0000 by UPI.', time: '8:12 AM', kind: 'Finance' },
  { id: 'm4', sender: 'Demo Courier', preview: 'Your parcel comes tomorrow before noon.', time: '7:40 AM', kind: 'Orders' },
  { id: 'm5', sender: 'Sample Store', preview: 'Weekend sale: 20% off on shoes', time: '7:05 AM', kind: 'Offers' },
]

export const otpMessages: DemoMessage[] = [
  inboxMessages[1],
  { id: 'o2', sender: 'Demo ID', preview: '730518 is your code to sign in to Demo ID. It works for 10 minutes.', time: '9:20 AM', kind: 'OTP', otp: '730518' },
]

export const serviceMessages: DemoMessage[] = [
  { id: 's1', sender: 'Demo Power', preview: 'Your electricity bill for November is ready.', time: '7:15 AM', kind: 'Bills', amount: '₹640', due: 'Due in 4 days' },
  { id: 's2', sender: 'Demo Bus', preview: 'Your bus ticket to Sampleton is ready. Seat 12, 9:30 PM.', time: 'Yesterday', kind: 'Travel' },
  { id: 's3', sender: 'Demo Courier', preview: 'Your parcel comes tomorrow before noon.', time: 'Yesterday', kind: 'Orders' },
  { id: 's4', sender: 'Sample Clinic', preview: 'Your visit is confirmed for 23 Dec, 10:30 AM.', time: 'Thu', kind: 'Bookings' },
]

export const offerMessages: DemoMessage[] = [
  { id: 'f1', sender: 'Sample Store', preview: 'Weekend sale: 20% off on shoes', time: '7:05 AM', kind: 'Offers' },
  { id: 'f2', sender: 'Demo Pizza', preview: 'Two for one on every large pizza tonight', time: 'Yesterday', kind: 'Offers' },
  { id: 'f3', sender: 'Acme Fashion', preview: 'New winter styles are in. Flat 30% off till Sunday', time: 'Thu', kind: 'Offers' },
]

export interface SpendCategory {
  id: string
  name: string
  amount: number
  color: string
}

/** The app's own category names and colours. */
export const spendCategories: SpendCategory[] = [
  { id: 'food', name: 'Food', amount: 6420, color: '#EA7317' },
  { id: 'bills', name: 'Bills', amount: 3890, color: '#A16207' },
  { id: 'travel', name: 'Travel', amount: 2760, color: '#0EA5E9' },
  { id: 'shopping', name: 'Shopping', amount: 2150, color: '#8B5CF6' },
  { id: 'other', name: 'Other', amount: 980, color: '#78716C' },
]
export const SPENT = spendCategories.reduce((sum, c) => sum + c.amount, 0)
export const RECEIVED = 45000
export const BUDGET = 20000

export const transactions = [
  { date: '19 Dec', iso: '2026-12-19', time: '08:12', merchant: 'Sample Kitchen', category: 'Food', amount: 349 },
  { date: '18 Dec', iso: '2026-12-18', time: '19:04', merchant: 'Acme Fiber', category: 'Bills', amount: 599 },
  { date: '17 Dec', iso: '2026-12-17', time: '18:31', merchant: 'Demo Cabs', category: 'Travel', amount: 142 },
  { date: '16 Dec', iso: '2026-12-16', time: '13:40', merchant: 'Sample Store', category: 'Shopping', amount: 1180 },
  { date: '15 Dec', iso: '2026-12-15', time: '17:22', merchant: 'Demo Tea House', category: 'Food', amount: 60 },
]

export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`
}

export type HeaderKind = 'trai' | 'scam'
export interface SampleSender {
  id: string
  raw: string
  kind: HeaderKind
}

export const sampleSenders: SampleSender[] = [
  { id: 'bank', raw: 'VM-ACMEBK-T', kind: 'trai' },
  { id: 'govt', raw: 'AD-DEMGOV-G', kind: 'trai' },
  { id: 'fiber', raw: 'JA-DEMOFB-S', kind: 'trai' },
  { id: 'store', raw: 'AD-SAMPLE-P', kind: 'trai' },
  { id: 'scam', raw: '+91 98•• ••0 002', kind: 'scam' },
]

export const brandNames: Record<string, string> = {
  DEMGOV: 'Demo Govt Office',
  ACMEBK: 'Acme Bank',
  DEMOFB: 'Demo Fiber',
  SAMPLE: 'Sample Store',
}

export const operatorCodes: Record<string, string> = { A: 'Airtel', V: 'Vi', J: 'Jio', B: 'BSNL' }
export const circleCodes: Record<string, string> = { D: 'Delhi', M: 'Mumbai', A: 'Andhra Pradesh and Telangana' }

/** What each ending means, in the words of the app's own SMS sender ID guide. */
export const suffixMeaning: Record<string, { label: string; detail: string; tint: 'success' | 'cobalt' | 'indigo' | 'amber'; filesTo: string }> = {
  G: { label: 'Government', detail: 'Official agencies and public advisories', tint: 'success', filesTo: 'Services · Govt' },
  T: { label: 'Transactional', detail: 'Bank alerts, payment confirmations and important OTPs', tint: 'cobalt', filesTo: 'Finance' },
  S: { label: 'Service', detail: 'Order updates, bills, deliveries and app login OTPs', tint: 'indigo', filesTo: 'Services' },
  P: { label: 'Promotional', detail: 'Offers, sales and marketing', tint: 'amber', filesTo: 'Offers, silent' },
}
