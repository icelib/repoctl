import { PassThrough } from 'node:stream'
import { checkbox, input, password, select } from '@icebreakers/monorepo-templates'
import { afterEach, describe, expect, it, vi } from 'vitest'

const streams: PassThrough[] = []

function createContext(signal?: AbortSignal) {
  const input = new PassThrough()
  const output = new PassThrough()
  streams.push(input, output)
  return { input, output, ...(signal ? { signal } : {}) }
}

afterEach(() => {
  for (const stream of streams.splice(0)) {
    stream.destroy()
  }
})

describe('published prompt cancellation compatibility', () => {
  const prompts = {
    checkbox: (context: ReturnType<typeof createContext>) => checkbox({ message: 'Choose', choices: [{ value: 'one' }] }, context),
    input: (context: ReturnType<typeof createContext>) => input({ message: 'Name' }, context),
    password: (context: ReturnType<typeof createContext>) => password({ message: 'Secret' }, context),
    select: (context: ReturnType<typeof createContext>) => select({ message: 'Choose', choices: [{ value: 'one' }] }, context),
  }

  it.each(Object.entries(prompts))('%s retains cancel() and its error', async (_, prompt) => {
    const result = prompt(createContext())
    const rejected = expect(result).rejects.toMatchObject({ name: 'CancelPromptError', message: 'Prompt was canceled' })
    result.cancel()
    result.cancel()
    await rejected
  })

  it('preserves the caller abort reason', async () => {
    const controller = new AbortController()
    const reason = new Error('Caller canceled')
    const result = input({ message: 'Name' }, createContext(controller.signal))
    const rejected = expect(result).rejects.toMatchObject({ name: 'AbortPromptError', cause: reason })
    controller.abort(reason)
    result.cancel()
    await rejected
  })

  it('accepts an already aborted caller signal', async () => {
    const reason = new Error('Already canceled')
    const result = input({ message: 'Name' }, createContext(AbortSignal.abort(reason)))
    await expect(result).rejects.toMatchObject({ name: 'AbortPromptError', cause: reason })
  })

  it('does not abort the caller signal when cancel() is called', async () => {
    const controller = new AbortController()
    const result = input({ message: 'Name' }, createContext(controller.signal))
    const rejected = expect(result).rejects.toMatchObject({ name: 'CancelPromptError' })
    result.cancel()
    await rejected
    expect(controller.signal.aborted).toBe(false)
  })

  it('keeps submitted answers and allows cancel() after settlement', async () => {
    const context = createContext()
    const result = input({ message: 'Name' }, context)
    await vi.waitFor(() => expect(context.output.readableLength).toBeGreaterThan(0))
    context.input.write('repoctl\r')
    await expect(result).resolves.toBe('repoctl')
    result.cancel()
    await expect(result).resolves.toBe('repoctl')
  })
})
