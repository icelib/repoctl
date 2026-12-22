import { expectType } from 'tsd'
import { checkbox, input, password, select } from '..'

type Cancelable<Value> = Promise<Value> & { cancel: () => void }

const answer = input({ message: 'Name' })
expectType<Cancelable<string>>(answer)
expectType<void>(answer.cancel())
expectType<Cancelable<string>>(password({ message: 'Secret' }))
expectType<Cancelable<number>>(select({ message: 'Choose', choices: [{ value: 1 }] }))
expectType<Cancelable<number[]>>(checkbox({ message: 'Choose', choices: [{ value: 1 }] }))
expectType<Cancelable<'one' | 'two'>>(select<'one' | 'two'>({ message: 'Choose', choices: [{ value: 'one' }] }))
expectType<Cancelable<('one' | 'two')[]>>(checkbox<'one' | 'two'>({ message: 'Choose', choices: [{ value: 'one' }] }))
expectType<Cancelable<string>>(input({ message: 'Name' }, { signal: AbortSignal.abort() }))
