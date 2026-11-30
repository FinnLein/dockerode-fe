"use client"

import { Language } from "@/src/entities/tasks/model/types/tasks"
import { Button } from "@/src/shared/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/src/shared/components/ui/dropdown-menu"
import { Text } from "@/src/shared/components/ui/text"
import { EllipsisVertical, Play } from "lucide-react"
import { useCollabSync } from "../model/hooks/useCollabSync"
import { useEvalTask } from "../model/hooks/useEvalTask"
import { useLeaveRoom } from "../model/hooks/useLeaveRoom"
import { useShareRoom } from "../model/hooks/useShareRoom"
import { useTaskLanguage } from "../model/hooks/useTaskLanguage"
import { EvalTaskCollabProps } from "../model/types/EvalTaskCollabProps"
import { AwarenessBar } from "./AwarenessBar"
import { CollabRoomControls } from "./CollabRoomControls"
import { TaskEditor } from "./TaskEditor"

const EvalTaskCollab = (props: EvalTaskCollabProps) => {
  const {
    roomId,
    taskId,
    language,
    initialCode,
    testCases,
    onRunCollab,
    isCollabRunning,
  } = props

  const { selectedLang, handleLanguageChange, code, setCode } = useEvalTask({
    language,
    initialCode,
  })

  const { ytext, awareness, isReady, isReadOnly, isOwner, role } =
    useCollabSync({
      taskId,
      selectedLang,
      setCode,
    })

  const { currentLang, handleLangChange } = useTaskLanguage({
    localLang: selectedLang,
    localSetLang: handleLanguageChange,
  })

  const leaveRoom = useLeaveRoom(() => setCode(ytext.toString()))
  const shareRoom = useShareRoom()

  if (!isReady) {
    return (
      <Text className="flex items-center justify-center md:h-[75vh]">
        Подключение к комнате...
      </Text>
    )
  }

  const handleRun = () => {
    onRunCollab({ roomId, testCases })
  }

  const roomControlsMenu = (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<EllipsisVertical className="h-5 w-5 shrink-0" />}
      />
      <DropdownMenuContent side="bottom" align="end" className="min-w-50">
        <CollabRoomControls
          roomId={roomId}
          isPending={false}
          onCreate={() => {}}
          onLeave={leaveRoom}
          onShare={shareRoom}
        />
      </DropdownMenuContent>
    </DropdownMenu>
  )

  return (
    <div className="flex w-full flex-col gap-2">
      <AwarenessBar roomId={roomId} isOwner={isOwner} role={role} />
      <TaskEditor
        ytext={ytext}
        awareness={awareness}
        code={code}
        setCode={setCode}
        language={language}
        currentLang={currentLang as Language}
        onLangChange={handleLangChange}
        roomControls={roomControlsMenu}
        isReadOnly={isReadOnly}
      />

      <Button
        leftIcon={<Play />}
        disabled={isCollabRunning}
        className="w-full"
        onClick={handleRun}
      >
        {isCollabRunning ? "Загрузка..." : "Запустить решение"}
      </Button>
    </div>
  )
}

export { EvalTaskCollab }
