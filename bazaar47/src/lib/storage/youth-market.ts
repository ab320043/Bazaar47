// lib/storage/youth-market.ts
import { Redis } from '@upstash/redis'
import type { YouthMarketApplication } from '@/types/youth-market'

const redis = Redis.fromEnv()
const YOUTH_KEY = 'youth_market_applications'

type YouthMap = Record<string, YouthMarketApplication>

async function getMap(): Promise<YouthMap> {
  try {
    const raw = await redis.get(YOUTH_KEY)
    return (raw as YouthMap) || {}
  } catch (error) {
    console.error('Redis get error (youth_market_applications):', error)
    return {}
  }
}

async function saveMap(map: YouthMap): Promise<void> {
  try {
    await redis.set(YOUTH_KEY, map)
  } catch (error) {
    console.error('Redis set error (youth_market_applications):', error)
    throw new Error('Failed to save youth market applications')
  }
}

export async function getAllYouthApplications(): Promise<YouthMarketApplication[]> {
  const map = await getMap()
  return Object.values(map)
}

export async function getYouthApplicationById(
  id: string
): Promise<YouthMarketApplication | undefined> {
  const map = await getMap()
  return map[id]
}

export async function createYouthApplication(
  input: Omit<YouthMarketApplication, 'id' | 'createdAt' | 'updatedAt'>
): Promise<YouthMarketApplication> {
  const map = await getMap()
  const now = new Date().toISOString()
  const app: YouthMarketApplication = {
    ...input,
    id: crypto.randomUUID(),
    createdAt: now,
    updatedAt: now,
  }
  map[app.id] = app
  await saveMap(map)
  return app
}

export async function updateYouthApplication(
  id: string,
  updates: Partial<YouthMarketApplication>
): Promise<YouthMarketApplication | undefined> {
  const map = await getMap()
  const existing = map[id]
  if (!existing) return undefined
  const updated: YouthMarketApplication = {
    ...existing,
    ...updates,
    updatedAt: new Date().toISOString(),
  }
  map[id] = updated
  await saveMap(map)
  return updated
}

export async function deleteYouthApplication(id: string): Promise<boolean> {
  const map = await getMap()
  if (!(id in map)) return false
  delete map[id]
  await saveMap(map)
  return true
}

export function countOccupiedYouthBooths(
  applications: YouthMarketApplication[],
  now = Date.now()
): number {
  return applications.filter((a) => {
    if (a.paymentStatus === 'paid') return true
    if (a.paymentStatus === 'pending' && a.holdExpiresAt) {
      return new Date(a.holdExpiresAt).getTime() > now
    }
    return false
  }).length
}