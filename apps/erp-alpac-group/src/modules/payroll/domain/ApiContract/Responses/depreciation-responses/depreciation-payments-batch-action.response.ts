export interface DepreciationPaymentsBatchActionResponse {
   depreciation_period_id: string;
   processed_count: number;
   already_in_target_state_count: number;
   total_processed_net_amount: number;
}
