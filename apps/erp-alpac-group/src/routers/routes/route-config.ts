import { RoleEnum } from "@app/core/enums/role.enum";
import { ModuleEnum } from "@app/core/enums/module.enum";
import { getPayrollRoutes } from "@app/routers/routes/payroll/payroll-routes";
import { getAdminRoutes } from "@app/routers/routes/admin/admin-routes";
import { getWorkManagementRoutes } from "@app/routers/routes/work-management/work-managment-routes";
import { getCorintoWarehouseRoutes } from "@app/routers/routes/warehouse/corinto/corinto-routes";
import { getManaguaWarehouseRoutes } from "@app/routers/routes/warehouse/managua/managua-routes";
import { getPurchasingRoutes } from "@app/routers/routes/purchasing/purchasing-routes";
import { getFinanceRoutes } from "@app/routers/routes/finance/finance-routes";
import { getWarehouseAdminRoutes } from "@app/routers/routes/warehouse-admin/warehouse-admin-routes";
import { getManagementRoutes } from "@app/routers/routes/management/management-routes";
import { getInventoryRoutes } from "./inventory/inventory.routes";

const {
  collboratorSection,
  gestionPayrollSection,
  gestionDisciplinariaSection,
  christmasBonusSection,
  payrollPeriodsHistorySection,
  applicationFromPayrollSection,
  activeDeductionSection,
  liquidacionSection,
  attendanceControlSection,
  subsidyHistorialSection,
  permissionPoliciesSection,
  personnelActionsSection,
} = getPayrollRoutes();

const {
  administrationUsersSection,
  administrationCostCentersSection,
  administrationAreasSection,
  administrationJobPositionsSection,
} = getAdminRoutes();

const { collaboratorProfileSection, permissionManagementSection } =
  getWorkManagementRoutes();

const {
  administrativeSection,
  warehouseCorintoSection,
  accessControlSection,
  scaleSection,
  inboundSection,
  warehouseReportSection,
} = getCorintoWarehouseRoutes();

const {
  warehouseManaguaSection,
  ongoingOperationsSection,
  warehouseAssignmentSection,
  warehouseDescargueSection,
  BodegaSection,
  ticketSection,
  supplyRequestsSection,
} = getManaguaWarehouseRoutes();

const { manageSection } = getWarehouseAdminRoutes();

const {
  supplierSection,
  purchaseRequestSection,
  quotesSection,
  purchaseOrderSection,
} = getPurchasingRoutes();

const { quoteAnalisysSection } = getFinanceRoutes();

const { analyzedQuoteSection } = getManagementRoutes();

const { 
  inventoryControl, 
  inventoryEntriesAndOutputs,
  reportsSection
} = getInventoryRoutes();

export const routeConfig = {
  [ModuleEnum.PAYROLL]: {
    [RoleEnum.ADMINISTRATOR]: [
      collboratorSection,
      gestionPayrollSection,
      payrollPeriodsHistorySection,
      applicationFromPayrollSection,
      activeDeductionSection,
      liquidacionSection,
      permissionPoliciesSection,
      attendanceControlSection,
      subsidyHistorialSection,
      gestionDisciplinariaSection,
      christmasBonusSection,
      personnelActionsSection,
    ],
    [RoleEnum.MANAGER]: [
      gestionDisciplinariaSection,
      christmasBonusSection,
      personnelActionsSection,
    ],
    [RoleEnum.OPERATOR]: [
      personnelActionsSection,
    ],
  },
  [ModuleEnum.ADMINISTRATION]: {
    [RoleEnum.ADMINISTRATOR]: [
      administrationUsersSection,
      administrationCostCentersSection,
      administrationAreasSection,
      administrationJobPositionsSection,
    ],
  },
  [ModuleEnum.WORK_MANAGEMENT]: {
    [RoleEnum.OPERATOR]: [
      collaboratorProfileSection,
      permissionManagementSection,
    ],
    [RoleEnum.MANAGER]: [
      collaboratorProfileSection,
      permissionManagementSection,
    ],
  },
  [ModuleEnum.WAREHOUSE_CORINTO]: {
    [RoleEnum.OPERATOR]: [
      administrativeSection,
      warehouseCorintoSection,
      accessControlSection,
      scaleSection,
      inboundSection,
      warehouseReportSection,
    ],
  },
  [ModuleEnum.WAREHOUSE_MANAGUA]: {
    [RoleEnum.OPERATOR]: [
      warehouseManaguaSection,
      ongoingOperationsSection,
      warehouseAssignmentSection,
      warehouseDescargueSection,
      BodegaSection,
      warehouseReportSection,
      supplyRequestsSection,
    ],
    [RoleEnum.ADMINISTRATOR]: [
      warehouseManaguaSection,
      ongoingOperationsSection,
      warehouseAssignmentSection,
      warehouseDescargueSection,
      BodegaSection,
      warehouseReportSection,
      ticketSection,
      supplyRequestsSection,
    ],
    [RoleEnum.MANAGER]: [
      warehouseManaguaSection,
      ongoingOperationsSection,
      warehouseAssignmentSection,
      warehouseDescargueSection,
      BodegaSection,
      warehouseReportSection,
      supplyRequestsSection,
    ],
    [RoleEnum.SUPERVISOR]: [
      warehouseManaguaSection,
      ongoingOperationsSection,
      warehouseAssignmentSection,
      warehouseDescargueSection,
      BodegaSection,
      warehouseReportSection,
      supplyRequestsSection,
    ],
  },
  [ModuleEnum.WAREHOUSE_ADMIN]: {
    [RoleEnum.OPERATOR]: [manageSection],
    [RoleEnum.ADMINISTRATOR]: [manageSection],
    [RoleEnum.MANAGER]: [manageSection],
    [RoleEnum.SUPERVISOR]: [manageSection],
  },
  [ModuleEnum.PURCHASING]: {
    [RoleEnum.ADMINISTRATOR]: [
      supplierSection,
      purchaseRequestSection,
      quotesSection,
      purchaseOrderSection,
    ],
    [RoleEnum.MANAGER]: [purchaseRequestSection],
    [RoleEnum.OPERATOR]: [purchaseRequestSection],
  },
  [ModuleEnum.FINANCE]: {
    [RoleEnum.ADMINISTRATOR]: [quoteAnalisysSection],
  },
  [ModuleEnum.MANAGEMENT]: {
    [RoleEnum.ADMINISTRATOR]: [analyzedQuoteSection],
  },
  [ModuleEnum.INVENTORY]: {
    [RoleEnum.ADMINISTRATOR]: [
      inventoryControl,
      inventoryEntriesAndOutputs,
      reportsSection
    ],
    [RoleEnum.MANAGER]: [
      inventoryControl,
      inventoryEntriesAndOutputs,
      reportsSection
    ],
    [RoleEnum.OPERATOR]: [
      inventoryControl,
      inventoryEntriesAndOutputs,
      reportsSection
    ]
  }
};
