import { ValueOf } from "type-fest"

const RoomRole = {
  owner: "owner",
  editor: "editor",
  sugger: "suggestor",
} as const

type RoomRole = ValueOf<typeof RoomRole>

export { RoomRole }
