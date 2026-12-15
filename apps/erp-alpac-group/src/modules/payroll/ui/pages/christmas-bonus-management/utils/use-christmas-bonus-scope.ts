import { RoleEnum } from "@app/core/enums/role.enum";
import { useUserStore } from "@app/shared/stores/useUserStore";

export const useChristmasBonusScope = () => {
  const { role, branchId } = useUserStore();

  const isAdministrator = role === RoleEnum.ADMINISTRATOR;
  const isSupervisor = role === RoleEnum.SUPERVISOR;

  return {
    isAdministrator,
    isSupervisor,
    canViewReports: isAdministrator || isSupervisor,
    supervisorBranchId: isSupervisor ? (branchId ?? undefined) : undefined,
    isSupervisorReady: !isSupervisor || Boolean(branchId),
  };
};
