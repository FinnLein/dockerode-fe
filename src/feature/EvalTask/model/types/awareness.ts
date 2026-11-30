import { RoomRole } from "@/src/entities/rooms/model/types/rooms"

interface AwarenessUser {
  id: string | number
  name?: string
  avatarUrl?: string | null
  color?: string
  role?: RoomRole | null
}

export type { AwarenessUser }
