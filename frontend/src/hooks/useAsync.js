import { useCallback, useEffect, useRef, useState } from 'react'
import { toAppError } from '../utils/errors'

/**
 * Runs an async loader and tracks { data, error, loading }.
 *   const { data, loading, error, reload } = useAsync(() => requestService.listActiveRequests(), [])
 * `reload({ silent: true })` refreshes without showing the loader.
 */
export default function useAsync(loader, deps = []) {
  const [state, setState] = useState({ data: undefined, error: null, loading: true })
  const loaderRef = useRef(loader)
  loaderRef.current = loader
  const callId = useRef(0)

  const run = useCallback(async ({ silent = false } = {}) => {
    const id = ++callId.current
    if (!silent) setState((s) => ({ ...s, loading: true, error: null }))
    try {
      const data = await loaderRef.current()
      if (id === callId.current) setState({ data, error: null, loading: false })
      return data
    } catch (err) {
      if (id === callId.current) setState((s) => ({ ...s, error: toAppError(err), loading: false }))
      return undefined
    }
  }, [])

  useEffect(() => {
    run()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return { ...state, reload: run, setData: (data) => setState((s) => ({ ...s, data })) }
}
