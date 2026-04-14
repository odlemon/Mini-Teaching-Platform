import type { Response, ParamsDictionary } from 'express-serve-static-core'
import { success } from '../lib/response'

export function paramId(params: ParamsDictionary, key = 'id') {
  return String(params[key])
}

export function sendOk<T>(res: Response, data: T) {
  return res.json(success(data))
}

export function sendCreated<T>(res: Response, data: T) {
  return res.status(201).json(success(data))
}
