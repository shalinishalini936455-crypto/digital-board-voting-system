import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  Category,
  DashboardStats,
  Notice,
  NoticeId,
  NoticeInput,
} from "../backend";
import { useActor } from "./useActor";

export function useAllNotices() {
  const { actor, isFetching } = useActor();
  return useQuery<Notice[]>({
    queryKey: ["notices"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllNotices();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 30000,
  });
}

export function useNoticesByCategory(category: Category) {
  const { actor, isFetching } = useActor();
  return useQuery<Notice[]>({
    queryKey: ["notices", "category", category],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getNoticesByCategory(category);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useNotice(id: NoticeId | null) {
  const { actor, isFetching } = useActor();
  return useQuery<Notice | null>({
    queryKey: ["notice", id?.toString()],
    queryFn: async () => {
      if (!actor || id === null) return null;
      return actor.getNotice(id);
    },
    enabled: !!actor && !isFetching && id !== null,
  });
}

export function useDashboardStats() {
  const { actor, isFetching } = useActor();
  return useQuery<DashboardStats | null>({
    queryKey: ["dashboardStats"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getDashboardStats();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateNotice() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: NoticeInput) => {
      if (!actor) throw new Error("Not connected");
      return actor.createNotice(input);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["notices"] });
      qc.invalidateQueries({ queryKey: ["dashboardStats"] });
    },
  });
}

export function useUpdateNotice() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, input }: { id: NoticeId; input: NoticeInput }) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateNotice(id, input);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["notices"] });
      qc.invalidateQueries({ queryKey: ["dashboardStats"] });
    },
  });
}

export function useDeleteNotice() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: NoticeId) => {
      if (!actor) throw new Error("Not connected");
      return actor.deleteNotice(id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["notices"] });
      qc.invalidateQueries({ queryKey: ["dashboardStats"] });
    },
  });
}
