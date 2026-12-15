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
import { getInventoryRoutes } from "@app/routers/routes/inventory/inventory.routes";
import { getAgencyCorintoRoutes } from "@app/routers/routes/agency/agency-corinto-routes";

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
  depreciationManagementSection,
} = getPayrollRoutes();

const {
  administrationUsersSection,
  administrationCostCentersSection,
  administrationAreasSection,
  administrationJobPositionsSection,
} = getAdminRoutes();

const {
  collaboratorProfileSection,
  permissionManagementSection,
  christmasBonusAdvancesSection,
} = getWorkManagementRoutes();

const {
  warehouseReportSection,
  administrativeSection,
  warehouseCorintoSection,
  accessControlSection,
  scaleSection,
  inboundSection,
  driversUploadSection: corintoDriversUploadSection,
  supplyRequestsSection: corintoSupplyRequestsSection,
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

const { quoteAnalisysSection, customerManagementSection, servicesSection, contractManagementSection } = getFinanceRoutes();

const { analyzedQuoteSection, contractAuthorizationSection } = getManagementRoutes();

const {
  inventoryControl,
  inventoryEntriesAndOutputs,
  reportsSection
} = getInventoryRoutes();

const inventoryAllowedSections = [
  inventoryControl,
  inventoryEntriesAndOutputs,
  reportsSection
];

const warehouseCorintoSections = [
  warehouseCorintoSection,
  administrativeSection,
  accessControlSection,
  scaleSection,
  inboundSection,
  corintoDriversUploadSection,
  corintoSupplyRequestsSection,
];

const { supplyRequestsSection: agencySupplyRequestsSection } =
  getAgencyCorintoRoutes();

const agencyCorintoSections = [agencySupplyRequestsSection];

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
      depreciationManagementSection,
    ],
    [RoleEnum.MANAGER]: [
      gestionDisciplinariaSection,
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
      christmasBonusAdvancesSection,
      permissionManagementSection,
    ],
  },
  [ModuleEnum.WAREHOUSE_CORINTO]: {
    [RoleEnum.ADMINISTRATOR]: warehouseCorintoSections,
    [RoleEnum.MANAGER]: warehouseCorintoSections,
    [RoleEnum.SUPERVISOR]: warehouseCorintoSections,
    [RoleEnum.OPERATOR]: warehouseCorintoSections,
  },
  [ModuleEnum.AGENCY_CORINTO]: {
    [RoleEnum.ADMINISTRATOR]: agencyCorintoSections,
    [RoleEnum.MANAGER]: agencyCorintoSections,
    [RoleEnum.SUPERVISOR]: agencyCorintoSections,
    [RoleEnum.OPERATOR]: agencyCorintoSections,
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
    [RoleEnum.ADMINISTRATOR]: [quoteAnalisysSection, customerManagementSection, servicesSection, contractManagementSection],
  },
  [ModuleEnum.MANAGEMENT]: {
    [RoleEnum.ADMINISTRATOR]: [analyzedQuoteSection, contractAuthorizationSection],
  },
  [ModuleEnum.INVENTORY]: {
    [RoleEnum.ADMINISTRATOR]: inventoryAllowedSections,
    [RoleEnum.SUPERVISOR]: inventoryAllowedSections,
    [RoleEnum.MANAGER]: inventoryAllowedSections,
    [RoleEnum.OPERATOR]: inventoryAllowedSections
  }
};
