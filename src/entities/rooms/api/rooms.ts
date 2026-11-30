import type {
  CreateRoomDto,
  RoomResponseDto,
  UpdateMemberRoleDto,
} from "@/generated/types"
import { api } from "@/src/shared/lib/api"

interface UpdateMemberRoleParams {
  userId: string
  dto: UpdateMemberRoleDto
}

const createRoom = async (dto: CreateRoomDto) => {
  return api.post<RoomResponseDto>("rooms", dto).then((res) => res.data)
}

const getRoom = async (id: string) => {
  return api.get<RoomResponseDto>(`rooms/${id}`).then((res) => res.data)
}

const updateMemberRole = async ({ userId, dto }: UpdateMemberRoleParams) => {
  return api.patch(`rooms/members/${userId}/role`, dto).then((res) => res.data)
}

export { createRoom, getRoom, updateMemberRole }
