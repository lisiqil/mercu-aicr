const Logger = {
  log: (...msg: any[]) => console.log('[MercuryForm Log] ', ...msg),
  error: (...msg: any[]) => console.error('[MercuryForm Error] ', ...msg)
}

export default Logger
