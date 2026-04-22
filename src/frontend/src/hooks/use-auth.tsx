import { useActor, useInternetIdentity } from "@caffeineai/core-infrastructure";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createActor } from "../backend";
import { SchoolRole } from "../types";
import type { UserProfile } from "../types";

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor(createActor);

  const query = useQuery<UserProfile | null>({
    queryKey: ["currentUserProfile"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  const save = async (profile: UserProfile) => {
    if (!actor) throw new Error("Actor not available");
    await actor.saveCallerUserProfile(profile);
    queryClient.invalidateQueries({ queryKey: ["currentUserProfile"] });
  };

  return { save };
}

export function useAuth() {
  const { isAuthenticated, isInitializing, isLoggingIn, login, clear } =
    useInternetIdentity();
  const queryClient = useQueryClient();
  const {
    data: userProfile,
    isLoading: profileLoading,
    isFetched,
  } = useGetCallerUserProfile();

  const logout = () => {
    clear();
    queryClient.clear();
  };

  const needsProfileSetup =
    isAuthenticated && !profileLoading && isFetched && userProfile === null;

  const role = userProfile?.role ?? null;

  const isAdmin = role === SchoolRole.admin;
  const isTeacher = role === SchoolRole.teacher;
  const isStudent = role === SchoolRole.student;
  const isParent = role === SchoolRole.parent;
  const isAdminOrTeacher = isAdmin || isTeacher;

  return {
    isAuthenticated,
    isInitializing,
    isLoggingIn,
    login,
    logout,
    userProfile,
    profileLoading,
    needsProfileSetup,
    role,
    isAdmin,
    isTeacher,
    isStudent,
    isParent,
    isAdminOrTeacher,
  };
}
