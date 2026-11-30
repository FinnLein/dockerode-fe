import { toast } from "@/src/shared/components/ui/toast"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { updateMemberRole } from "../../api/rooms"

const useUpdateMemberRole = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (params: Parameters<typeof updateMemberRole>[0]) =>
      updateMemberRole(params),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["room", variables.dto.roomId],
      })
      toast.add({
        type: "success",
        title: "Роль обновлена",
        description: "Права участника успешно изменены.",
      })
    },
    onError: () => {
      toast.add({
        type: "error",
        title: "Ошибка",
        description: "Не удалось изменить роль участника.",
      })
    },
  })
}

export { useUpdateMemberRole }
