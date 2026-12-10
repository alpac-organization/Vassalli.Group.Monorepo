export interface SelectMachineryModalProps {
    isOpen:         boolean;
    title?:         string;
    tableTitle?:    string;
    onClose?:       () => void;
    onSelect?:      (selectedMachinery: any) => void;
}