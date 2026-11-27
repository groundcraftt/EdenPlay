import type { Project } from '../data/catalog'
import { publicRepository } from './publicRepository'

export const projectRepository = {
  async list(): Promise<Project[]> { return publicRepository.projects() },
}
