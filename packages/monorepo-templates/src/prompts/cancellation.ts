import type promptInput from '@inquirer/input'

type PromptContext = NonNullable<Parameters<typeof promptInput>[1]>

class CancelPromptError extends Error {
  override name = 'CancelPromptError'
  override message = 'Prompt was canceled'
}

/** Preserve the cancellation contract exposed before Inquirer 7. */
export function withCancellation<Value, Config>(
  prompt: (config: Config, context?: PromptContext) => Promise<Value>,
  config: Config,
  context?: PromptContext,
): Promise<Value> & { cancel: () => void } {
  const controller = new AbortController()
  const cancellation = new CancelPromptError()
  const signal = context?.signal
    ? AbortSignal.any([context.signal, controller.signal])
    : controller.signal
  const result = prompt(config, { ...context, signal }).catch((error: unknown) => {
    if (error instanceof Error && error.name === 'AbortPromptError' && error.cause === cancellation) {
      throw cancellation
    }
    throw error
  })
  return Object.assign(result, { cancel: () => controller.abort(cancellation) })
}
