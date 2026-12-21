import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface UserState {
  fullName: string;
  email: string;
  userName: string;
  identificationNumber: string;
  pictureUrl: string;
  companyId: string;
  companyName: string;
  companyAlias: string;
  moduleCode: string;
  moduleName: string;
  userType: string;
  role: string;
  moduleBasePath: string;
  areaId: string;
  branchId: string;
  branchCode: string;
  costCenterId: string;
  costCenterName: string;
  costCenterCode: string;
}

const initialUserState: UserState = {
  fullName: '',
  email: '',
  userName: '',
  identificationNumber: '',
  pictureUrl: '',
  companyId: '',
  companyName: '',
  companyAlias: '',
  moduleCode: '',
  moduleName: '',
  userType: '',
  role: '',
  moduleBasePath: '',
  areaId: '',
  branchId: '',
  branchCode: '',
  costCenterId: '',
  costCenterName: '',
  costCenterCode: '',
};

export const useUserStore = create<UserState>()(
  persist(
    () => ({ ...initialUserState }),
    {
      name: 'user-data',
    },
  ),
);

export const clearUserStore = () => {
  useUserStore.setState({ ...initialUserState });
  void useUserStore.persist.clearStorage();
};
