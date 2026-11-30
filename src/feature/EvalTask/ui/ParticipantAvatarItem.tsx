"use client"

import { useUpdateMemberRole } from "@/src/entities/rooms/model/hooks/useUpdateMemberRole"
import { RoomRole } from "@/src/entities/rooms/model/types/rooms"
import { Button } from "@/src/shared/components/ui/button"
import { Text } from "@/src/shared/components/ui/text"
import { Popover } from "@base-ui/react/popover"
import { clsx } from "cn"
import { Check, Loader2, ShieldCheck, UserPen } from "lucide-react"
import Image from "next/image"
import { useState } from "react"
import { useAuth } from "../../Auth/model/useAuth"
import { AwarenessUser } from "../model/types/awareness"

interface ParticipantAvatarItemProps {
  participant: AwarenessUser
  roomId: string
  isOwner: boolean
}

export const ParticipantAvatarItem = ({
  participant,
  roomId,
  isOwner,
}: ParticipantAvatarItemProps) => {
  const { user: currentUser } = useAuth()
  const [open, setOpen] = useState(false)
  const { mutate: updateRole, isPending } = useUpdateMemberRole()

  const currentRole = participant.role ?? "suggestor"
  const isSelf = String(currentUser?.id) === String(participant.id)
  const canManage = isOwner && !isSelf && currentRole !== "owner"

  const handleRoleChange = (newRole: Exclude<RoomRole, "owner">) => {
    if (newRole === currentRole) return

    updateRole(
      {
        userId: String(participant.id),
        dto: {
          roomId,
          role: newRole,
        },
      },
      {
        onSuccess: () => {
          setOpen(false)
        },
      }
    )
  }

  const avatarContent = (
    <div
      data-user-id={participant.id}
      style={{
        borderColor: participant.color ?? "transparent",
      }}
      className="relative flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 bg-muted text-xs font-medium ring-2 ring-background transition-transform hover:scale-105"
    >
      {participant.avatarUrl ? (
        <Image
          src={participant.avatarUrl}
          alt={participant.name ?? "User avatar"}
          width={32}
          height={32}
          unoptimized
          className="h-full w-full object-cover"
        />
      ) : (
        <Text as="span">{participant.name?.[0]?.toUpperCase() ?? "?"}</Text>
      )}
    </div>
  )

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger delay={150} closeDelay={200} render={avatarContent} />

      <Popover.Portal>
        <Popover.Positioner side="bottom" align="center" sideOffset={8}>
          <Popover.Popup className="z-50 w-56 animate-in rounded-xl border bg-popover p-3 text-popover-foreground shadow-md fade-in-0 outline-none zoom-in-95">
            <div className="flex flex-col gap-2">
              <div
                className={clsx("flex items-center justify-between pb-2", {
                  "border-b": !isSelf,
                })}
              >
                <div className="flex min-w-0 items-center gap-1">
                  <Text as="span" weight={"medium"} className="truncate">
                    {participant.name ?? "Участник"}
                    {isSelf && " (Вы)"}
                  </Text>
                  <Text variant={"muted"} as="span">
                    {currentRole === "owner"
                      ? "Владелец комнаты"
                      : currentRole === "editor"
                        ? "Редактор"
                        : "Наблюдатель"}
                  </Text>
                </div>
              </div>

              {canManage && (
                <div className="flex flex-col gap-1">
                  <Text
                    weight={"medium"}
                    variant={"muted"}
                    className="text-[11px] tracking-wider uppercase"
                  >
                    Права доступа
                  </Text>

                  <Button
                    variant={currentRole === "editor" ? "secondary" : "ghost"}
                    size="sm"
                    disabled={isPending}
                    onClick={() => handleRoleChange("editor")}
                    className="h-8 px-2 text-xs"
                    layout="spread"
                    leftIcon={<UserPen className="h-3.5 w-3.5 text-primary" />}
                    rightIcon={
                      isPending && currentRole !== "editor" ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        currentRole === "editor" && (
                          <Check className="h-3.5 w-3.5" />
                        )
                      )
                    }
                  >
                    Редактор
                  </Button>

                  <Button
                    variant={
                      currentRole === "suggestor" ? "secondary" : "ghost"
                    }
                    size="sm"
                    disabled={isPending}
                    onClick={() => handleRoleChange("suggestor")}
                    className="h-8 px-2 text-xs"
                    layout="spread"
                    leftIcon={
                      <ShieldCheck className="h-3.5 w-3.5 text-muted-foreground" />
                    }
                    rightIcon={
                      isPending && currentRole !== "suggestor" ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        currentRole === "suggestor" && (
                          <Check className="h-3.5 w-3.5" />
                        )
                      )
                    }
                  >
                    Только просмотр
                  </Button>
                </div>
              )}
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}
