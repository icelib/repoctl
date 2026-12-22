import promptCheckbox from '@inquirer/checkbox'
import promptInput from '@inquirer/input'
import promptPassword from '@inquirer/password'
import promptSelect from '@inquirer/select'
import { withCancellation } from './cancellation'

export function checkbox<Value>(...args: Parameters<typeof promptCheckbox<Value>>) {
  return withCancellation(promptCheckbox<Value>, ...args)
}

export function input(...args: Parameters<typeof promptInput>) {
  return withCancellation(promptInput, ...args)
}

export function password(...args: Parameters<typeof promptPassword>) {
  return withCancellation(promptPassword, ...args)
}

export function select<Value>(...args: Parameters<typeof promptSelect<Value>>) {
  return withCancellation(promptSelect<Value>, ...args)
}
