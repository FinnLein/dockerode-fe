import { RoomRole } from "@/src/entities/rooms/model/types/rooms"
import { Code, Language } from "@/src/entities/tasks/model/types/tasks"
import { toast } from "@/src/shared/components/ui/toast"
import { useHocuspocusProvider } from "@hocuspocus/provider-react"
import { useEffect, useRef, useState } from "react"
import * as Y from "yjs"
import { upsertSavedCode } from "../lib/savedCode"

interface UseCollabSyncParams {
  taskId: string
  selectedLang: Language
  setCode: (code: string) => void
}

const TOAST_ID = "collab-readonly-toast"
const TOAST_IMPROVING_ID = "collab-readonly-toast-improving"

const useSyncReadyState = () => {
  const provider = useHocuspocusProvider()
  const [hasSynced, setHasSynced] = useState(() => provider.synced)

  useEffect(() => {
    const handleSynced = ({ state }: { state: boolean }) => {
      if (state) {
        setHasSynced(true)
      }
    }

    provider.on("synced", handleSynced)

    return () => {
      provider.off("synced", handleSynced)
    }
  }, [provider])

  return hasSynced
}

const useCodePersistence = (
  ytext: Y.Text,
  isReady: boolean,
  taskId: string,
  selectedLang: Language,
  setCode: (code: string) => void
) => {
  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>

    const sync = () => {
      const currentCode = ytext.toString()
      setCode(currentCode)

      if (!isReady) return

      clearTimeout(timeoutId)
      const code: Code = {
        language: selectedLang,
        template: currentCode,
      }

      timeoutId = setTimeout(() => {
        upsertSavedCode(taskId, code)
      }, 200)
    }

    sync()
    ytext.observe(sync)

    return () => {
      ytext.unobserve(sync)
      clearTimeout(timeoutId)
    }
  }, [ytext, isReady, setCode, taskId, selectedLang])
}

const useRoomAccess = (
  provider: ReturnType<typeof useHocuspocusProvider>,
  isReady: boolean
) => {
  const [role, setRole] = useState<RoomRole | null>(null)
  const prevRoleRef = useRef<RoomRole | null>(null)
  const isReadOnly = role !== "owner" && role !== "editor"

  useEffect(() => {
    if (!provider || !isReady) return

    const handleStateless = ({ payload }: { payload: string }) => {
      try {
        const data = JSON.parse(payload) as {
          type?: string
          isReadOnly?: boolean
          role?: RoomRole
        }

        if (data.type === "PERMISSIONS" && data.role) {
          if (data.role === "suggestor") {
            toast.add({
              id: TOAST_ID,
              type: "info",
              title: "Режим просмотра",
              description:
                "Вы не можете вносить изменения в текущий холст. Ваши изменения увидят только, если вы предложите их.",
              timeout: 15_000,
            })
          } else if (
            prevRoleRef.current === "suggestor" &&
            data.role === "editor"
          ) {
            toast.close(TOAST_ID)
            toast.add({
              id: TOAST_IMPROVING_ID,
              type: "info",
              title: "Повышение!",
              description: "Вам выданы права на редактирование.",
              timeout: 15_000,
            })
          }

          prevRoleRef.current = data.role
          setRole(data.role)
        }
      } catch {
        // Игнорируем некорректный JSON
      }
    }

    provider.on("stateless", handleStateless)
    provider.sendStateless(JSON.stringify({ type: "GET_PERMISSIONS" }))

    return () => {
      provider.off("stateless", handleStateless)
    }
  }, [provider, isReady])

  return { role, isReadOnly, isOwner: role === "owner" }
}

const useCollabSync = ({
  taskId,
  selectedLang,
  setCode,
}: UseCollabSyncParams) => {
  const provider = useHocuspocusProvider()
  const isReady = useSyncReadyState()

  const ytext = provider.document.getText("code")
  const awareness = provider.awareness ?? null

  useCodePersistence(ytext, isReady, taskId, selectedLang, setCode)
  const { role, isReadOnly, isOwner } = useRoomAccess(provider, isReady)

  return {
    ytext,
    awareness,
    isReady,
    role,
    isReadOnly,
    isOwner,
  }
}

export { useCollabSync }
