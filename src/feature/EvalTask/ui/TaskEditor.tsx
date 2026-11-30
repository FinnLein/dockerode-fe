"use client"

import { Language } from "@/src/entities/tasks/model/types/tasks"
import { CollabMonacoEditor } from "@/src/shared/components/ui/collab-monaco-editor/collab-monaco-editor"
import { MonacoEditor } from "@/src/shared/components/ui/monaco-editor"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/shared/components/ui/select/select"
import { TaskEditorProps } from "../model/types/TaskEditorProps"

const TaskEditor = (props: TaskEditorProps) => {
  const {
    ytext,
    awareness,
    code,
    setCode,
    language,
    currentLang,
    onLangChange,
    roomControls,
    isReadOnly,
  } = props

  const languageLabels: Record<Language, string> = {
    javascript: "JavaScript",
    golang: "Golang",
    python: "Python",
  }

  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <Select
          value={languageLabels[currentLang]}
          onValueChange={(val) => onLangChange(val as Language)}
        >
          <SelectTrigger className="min-w-0 flex-1">
            <SelectValue placeholder="Выберите язык" />
          </SelectTrigger>
          <SelectContent>
            {language.map((lang) => (
              <SelectItem key={lang} value={lang}>
                {languageLabels[lang]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {roomControls}
      </div>

      {ytext ? (
        <CollabMonacoEditor
          ytext={ytext}
          awareness={awareness}
          language={currentLang}
          height="60vh"
          readOnly={isReadOnly}
        />
      ) : (
        <MonacoEditor
          value={code}
          onChange={setCode}
          language={currentLang}
          height="60vh"
        />
      )}
    </>
  )
}

export { TaskEditor }
