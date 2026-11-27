import type { Product } from '../data/catalog'
import { publicRepository } from './publicRepository'

export const productRepository = {
  async list(): Promise<Product[]> { return publicRepository.products() },
}

export const WHATSAPP_NUMBER = ''
