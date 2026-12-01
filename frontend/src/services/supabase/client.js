import { requireSupabase } from '../../lib/supabaseClient'
import { AppError, ERROR_CODES, toAppError } from '../../utils/errors'

export const db = () => requireSupabase()

/** Unwrap a Supabase response: return data or throw an AppError with our error code. */
export function unwrap({ data, error }) {
  if (error) throw toAppError(error)
  return data
}

/** Call a SQL function (supabase/nabd_database.sql section 5). */
export async function rpc(name, params = {}) {
  return unwrap(await db().rpc(name, params))
}

export async function currentUserId() {
  const { data } = await db().auth.getSession()
  const id = data?.session?.user?.id
  if (!id) throw new AppError(ERROR_CODES.NOT_AUTHENTICATED)
  return id
}
