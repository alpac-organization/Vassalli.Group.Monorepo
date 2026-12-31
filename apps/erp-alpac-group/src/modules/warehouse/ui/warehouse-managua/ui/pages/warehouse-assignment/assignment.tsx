import { m } from "framer-motion";
import { useCallback, useMemo, useState } from "react";
import { DataTable, Pagination } from "@alpac/design-system";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { useAlertState } from "@app/shared/hooks/useAlertState";
import { useMappedError } from "@app/shared/hooks/useMappedError";
import { Loader } from "@app/shared/components/loaders/loader";
import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import { useWarehouseAssignment } from "@app/modules/warehouse/ui/hooks/warehouse-managua/useAssignment";
import type { AssignmentOperationalDto } from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/warehouse-managua/warehouse-assignment/get-assignments";
import { AssignmentHeader } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/warehouse-assignment/components/assignment-header/assignment-header";
import { AssignmentFilters } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/warehouse-assignment/components/assignment-filters/assignment-filters";
import { getAssignmentColumns } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/warehouse-assignment/components/assignment-table/assignment-columns";
import { AssignmentDetailModal } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/warehouse-assignment/components/assignment-detail-modal/assignment-detail-modal";
import { DeleteAssignmentModal } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/warehouse-assignment/components/assignment-form-modal/delete-assignment-modal";
import { CreateAssignmentModal } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/warehouse-assignment/components/assignment-form-modal/create-assignment-modal";
import type { AssignmentPageFilters } from "@app/modules/warehouse/ui/warehouse-managua/ui/pages/warehouse-assignment/types/assignment-page.types";

const PAGE_SIZE = 10;
const EMPTY_FILTERS: AssignmentPageFilters = {
  po_code: "",
  reception_code: "",
  document_number: "",
  status: "",
  customer_id: "",
};

type AssignmentDetailSelection = {
  operational_order_id: string | null;
  assignment_id: string | null;
};

export function AssignmentPage() {
  const { companyId, moduleCode } = useUserStore();
  const { AlertComponent, handleRequestError, handleRequestSuccess } =
    useAlertState();
  const { getMappedError } = useMappedError();

  const [pageNumber, setPageNumber] = useState(1);
  const [appliedFilters, setAppliedFilters] =
    useState<AssignmentPageFilters>(EMPTY_FILTERS);

  const [selectedDetail, setSelectedDetail] =
    useState<AssignmentDetailSelection | null>(null);
  const [deletingAssignment, setDeletingAssignment] =
    useState<AssignmentOperationalDto | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const payloadAssignments = useMemo(
    () => ({
      company_id: companyId,
      module_code: moduleCode,
      page_number: pageNumber,
      page_size: PAGE_SIZE,
      status:
        appliedFilters.status !== undefined && appliedFilters.status !== ""
          ? Number(appliedFilters.status)
          : undefined,
      po_code: appliedFilters.po_code?.trim() || undefined,
      reception_code: appliedFilters.reception_code?.trim() || undefined,
      document_number: appliedFilters.document_number?.trim() || undefined,
      customer_id: appliedFilters.customer_id?.trim() || undefined,
    }),
    [companyId, moduleCode, pageNumber, appliedFilters],
  );

  const { GetAssignments, SendToUnloading } = useWarehouseAssignment({
    payloadAssignments,
  });

  const { data: assignmentsData, isLoading, isFetching } = GetAssignments;
  const items = assignmentsData?.data ?? [];

  const handleApplyFilters = useCallback((filters: AssignmentPageFilters) => {
    setAppliedFilters(filters);
    setPageNumber(1);
  }, []);

  const handleClearFilters = useCallback(() => {
    setAppliedFilters(EMPTY_FILTERS);
    setPageNumber(1);
  }, []);

  const handleViewDetail = useCallback((assignment: AssignmentOperationalDto) => {
    setSelectedDetail({
      operational_order_id: assignment.operational_order_id ?? null,
      assignment_id: assignment.assignment_id ?? null,
    });
  }, []);

  const handleCreateClick = useCallback(() => {
    setIsCreateModalOpen(true);
  }, []);

  const handleCreateSuccess = useCallback(
    (data: { assignment_id: string; operational_order_id: string }) => {
      setIsCreateModalOpen(false);
      handleRequestSuccess("Asignación operativa creada exitosamente");
      setSelectedDetail({
        operational_order_id: data.operational_order_id,
        assignment_id: data.assignment_id,
      });
    },
    [handleRequestSuccess],
  );

  const handleDelete = useCallback((assignment: AssignmentOperationalDto) => {
    setDeletingAssignment(assignment);
  }, []);

  const handleSendToUnloading = useCallback(
    async (assignment: {
      operational_order_id?: string | null;
      assignment_id?: string | null;
    }): Promise<boolean> => {
      if (!assignment.operational_order_id || !assignment.assignment_id)
        return false;
      try {
        await SendToUnloading.mutateAsync({
          company_id: companyId,
          module_code: moduleCode,
          operational_order_id: assignment.operational_order_id,
          assignment_id: assignment.assignment_id,
        });
        handleRequestSuccess(
          "Asignación operativa enviada a bodega para descarga exitosamente",
        );
        return true;
      } catch (err: unknown) {
        const mapped = getMappedError(err as ApiErrorResponse);
        handleRequestError(
          mapped?.description || "Error al enviar la asignación a bodega",
        );
        return false;
      }
    },
    [
      SendToUnloading,
      companyId,
      moduleCode,
      getMappedError,
      handleRequestError,
      handleRequestSuccess,
    ],
  );

  const columns = useMemo(
    () =>
      getAssignmentColumns({
        onViewDetail: handleViewDetail,
        onDelete: handleDelete,
        onSendToUnloading: handleSendToUnloading,
      }),
    [handleDelete, handleSendToUnloading, handleViewDetail],
  );

  return (
    <m.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5 }}
      className="flex flex-col gap-4 sm:gap-6 min-w-0 w-full"
    >
      {isLoading && <Loader title="Cargando asignaciones..." />}

      <AssignmentHeader onCreateClick={handleCreateClick} />

      <AssignmentFilters
        onApply={handleApplyFilters}
        onClear={handleClearFilters}
      />

      <DataTable
        title="Asignaciones Operativas"
        data={items}
        columns={columns}
        pagination={
          <Pagination
            currentPage={assignmentsData?.page_number ?? pageNumber}
            pageSize={assignmentsData?.page_size ?? PAGE_SIZE}
            totalRecords={assignmentsData?.total ?? 0}
            onPageChange={setPageNumber}
            disabled={isFetching}
          />
        }
      />

      <AssignmentDetailModal
        isOpen={Boolean(selectedDetail?.assignment_id && selectedDetail?.operational_order_id)}
        onClose={() => setSelectedDetail(null)}
        operationalOrderId={selectedDetail?.operational_order_id ?? null}
        assignmentId={selectedDetail?.assignment_id ?? null}
        onNavigateToAssignment={(orderId, assignmentId) => {
          setSelectedDetail((prev) =>
            prev
              ? { ...prev, operational_order_id: orderId, assignment_id: assignmentId }
              : prev,
          );
        }}
        onSendToUnloading={(detail) => {
          void handleSendToUnloading(detail).then((sent) => {
            if (sent) setSelectedDetail(null);
          });
        }}
        isSendingToUnloading={SendToUnloading.isPending}
      />

      <CreateAssignmentModal
        key={isCreateModalOpen ? "create-assignment-open" : "create-assignment-closed"}
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreated={handleCreateSuccess}
        onError={handleRequestError}
      />

      <DeleteAssignmentModal
        isOpen={Boolean(deletingAssignment)}
        onClose={() => setDeletingAssignment(null)}
        operationalOrderId={deletingAssignment?.operational_order_id ?? null}
        assignment={deletingAssignment}
        onSuccess={() => {
          handleRequestSuccess("Asignación operativa eliminada exitosamente");
        }}
        onError={(err) => {
          handleRequestError(err);
        }}
      />

      {AlertComponent}
    </m.div>
  );
}
export default AssignmentPage;
