import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Minimal stack navigator wired to browser history, so the Android back button and the
 * iOS back-swipe move between screens instead of leaving the app. No router needed for 5 screens.
 */
export function useScreenStack<S extends { name: string }>(initial: S) {
  const [stack, setStack] = useState<S[]>([initial])
  // popstate events we triggered ourselves and already applied to the stack.
  const ignoredPops = useRef(0)

  useEffect(() => {
    const onPop = () => {
      if (ignoredPops.current > 0) {
        ignoredPops.current -= 1
        return
      }
      setStack((s) => (s.length > 1 ? s.slice(0, -1) : s))
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const push = useCallback((screen: S) => {
    window.history.pushState({ screen: screen.name }, '')
    setStack((s) => [...s, screen])
  }, [])

  /** Replace the current screen's state without adding a history entry. */
  const replaceTop = useCallback((screen: S) => {
    setStack((s) => [...s.slice(0, -1), screen])
  }, [])

  const back = useCallback(() => window.history.back(), [])

  /**
   * Go back to the most recent screen called `name`, optionally updating it
   * (e.g. return to the form with the pin the user just confirmed).
   */
  const popTo = useCallback(
    (name: S['name'], update?: (screen: S) => S) => {
      const index = stack.map((s) => s.name).lastIndexOf(name)
      if (index < 0) return
      const steps = stack.length - 1 - index
      if (steps > 0) {
        ignoredPops.current += 1
        window.history.go(-steps)
      }
      setStack((s) => {
        const next = s.slice(0, index + 1)
        if (update) next[index] = update(next[index])
        return next
      })
    },
    [stack],
  )

  const has = useCallback((name: S['name']) => stack.some((s) => s.name === name), [stack])

  return { screen: stack[stack.length - 1], push, replaceTop, back, popTo, has }
}
