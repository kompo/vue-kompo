const isPageGone = vue => vue.$root._isDestroyed

/** A timer that does nothing once the page that started it is gone. */
export const pageTimeout = (vue, callback, delay) => setTimeout(() => isPageGone(vue) || callback(), delay)

/** A request whose answer, or failure, is dropped once the page that sent it is gone. */
export const pageRequest = (vue, request) => {
    const unlessGone = settle => answer => isPageGone(vue) ? new Promise(() => {}) : settle(answer)

    return axios(request).then(unlessGone(response => response), unlessGone(error => Promise.reject(error)))
}

/** Tells the app that a request got no answer: a cancelled one is not reported. `retry` sends it again. */
export const reportConnectionLost = (vue, error, retry, { isSave = false } = {}) => {
    if (error.message !== 'Network Error' || !window._kompo.connectionLost) return false

    window._kompo.connectionLost({ vue, retry, isSave })
    return true
}
