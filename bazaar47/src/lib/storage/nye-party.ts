// lib/storage/nye-party.ts
import { Redis } from '@upstash/redis'
import type { NyeTicketOrder } from '@/types/nye-party'

const redis = Redis.fromEnv()
const ORDERS_KEY = 'nye_party_orders'

type OrdersMap = Record<string, NyeTicketOrder>

async function getMap(): Promise<OrdersMap> {
  try {
    const raw = await redis.get(ORDERS_KEY)
    return (raw as OrdersMap) || {}
  } catch (error) {
    console.error('Redis get error (nye_party_orders):', error)
    return {}
  }
}

async function saveMap(map: OrdersMap): Promise<void> {
  try {
    await redis.set(ORDERS_KEY, map)
  } catch (error) {
    console.error('Redis set error (nye_party_orders):', error)
    throw new Error('Failed to save NYE orders')
  }
}

export async function getAllNyeOrders(): Promise<NyeTicketOrder[]> {
  const map = await getMap()
  return Object.values(map)
}

export async function getNyeOrderById(id: string): Promise<NyeTicketOrder | undefined> {
  const map = await getMap()
  return map[id]
}

export async function createNyeOrder(
  input: Omit<NyeTicketOrder, 'id' | 'createdAt' | 'updatedAt'>
): Promise<NyeTicketOrder> {
  const map = await getMap()
  const now = new Date().toISOString()
  const order: NyeTicketOrder = {
    ...input,
    id: crypto.randomUUID(),
    createdAt: now,
    updatedAt: now,
  }
  map[order.id] = order
  await saveMap(map)
  return order
}

export async function updateNyeOrder(
  id: string,
  updates: Partial<NyeTicketOrder>
): Promise<NyeTicketOrder | undefined> {
  const map = await getMap()
  const existing = map[id]
  if (!existing) return undefined
  const updated: NyeTicketOrder = {
    ...existing,
    ...updates,
    updatedAt: new Date().toISOString(),
  }
  map[id] = updated
  await saveMap(map)
  return updated
}

export async function deleteNyeOrder(id: string): Promise<boolean> {
  const map = await getMap()
  if (!(id in map)) return false
  delete map[id]
  await saveMap(map)
  return true
}