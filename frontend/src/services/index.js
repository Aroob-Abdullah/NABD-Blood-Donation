/**
 * ============================================================
 *  Application / Business Logic layer entry point (SDD 3.3)
 * ============================================================
 * Pages ONLY import services from this file. Both implementations expose
 * exactly the same functions and return the same object shapes:
 *
 *   ./mock/*      -> demo data in the browser (no database needed)
 *   ./supabase/*  -> real Supabase database (PostgreSQL + Auth + RLS)
 *
 * Switch with VITE_USE_MOCK in frontend/.env (see .env.example).
 * The full list of functions and what they return is in ./CONTRACT.md
 */
import { USE_MOCK } from '../config/env'
import * as mock from './mock'
import * as live from './supabase'

const impl = USE_MOCK ? mock : live

export const IS_MOCK = USE_MOCK

export const authService = impl.authService
export const profileService = impl.profileService
export const centerService = impl.centerService
export const requestService = impl.requestService
export const appointmentService = impl.appointmentService
export const slotService = impl.slotService
export const historyService = impl.historyService
export const stockService = impl.stockService
export const notificationService = impl.notificationService
export const dashboardService = impl.dashboardService
