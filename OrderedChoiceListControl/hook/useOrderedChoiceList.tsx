import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { IInputs } from "../generated/ManifestTypes";
import { ChoiceOption } from "../interfaces/ChoiceOption";
import {
    areOrdersEqual,
    ChoiceSourceProperty,
    countUnavailableValues,
    getAvailableChoiceOptions,
    getNaturalOrder,
    mapSelectedToOptions,
    meetsMinimum,
    moveOption,
    moveOptionDown,
    moveOptionUp,
    parseOrderedValue,
    parseSelectionMode,
    parseWholeNumberSetting,
    removeOption,
    resolveConfigError,
    resolveOrderAllSelection,
    resolveResetOrder,
    sanitizeOrder,
    serializeOrder,
    toggleOption,
} from "../lib/orderedList";

interface IUseOrderedChoiceListParams {
    context: ComponentFramework.Context<IInputs>;
    onOrderedValueChange: (value: string) => void;
}

export const useOrderedChoiceList = ({ context, onOrderedValueChange }: IUseOrderedChoiceListParams) => {
    // choiceSource can be OptionSet or MultiSelectOptionSet, we only use its metadata.
    const choiceProperty = context.parameters.choiceSource as unknown as ChoiceSourceProperty | undefined;
    const metadataOptions = getAvailableChoiceOptions(choiceProperty);
    const isLoadingOptions = metadataOptions === undefined;

    const options: ChoiceOption[] = useMemo(
        () => (metadataOptions ?? []).map((option) => ({ value: option.Value, label: option.Label })),
        [metadataOptions]
    );

    const validValues = useMemo(() => new Set(options.map((option) => option.value)), [options]);
    const naturalOrder = useMemo(() => getNaturalOrder(options), [options]);

    const selectionMode = parseSelectionMode(context.parameters.selectionMode?.raw);
    const isOrderAll = selectionMode === "OrderAll";
    const maxSelectedOptions = parseWholeNumberSetting(context.parameters.maxSelectedOptions?.raw);
    const minSelectedOptions = parseWholeNumberSetting(context.parameters.minSelectedOptions?.raw);
    const showResetButton = context.parameters.showResetButton?.raw ?? true;
    const showMoveButtons = context.parameters.showMoveButtons?.raw ?? true;
    const fullWidth = context.parameters.fullWidth?.raw ?? false;
    const isDisabled = context.mode.isControlDisabled;

    // Min/max don't apply in OrderAll mode.
    const configError = useMemo(
        () => (isOrderAll ? null : resolveConfigError(minSelectedOptions, maxSelectedOptions, options.length)),
        [isOrderAll, minSelectedOptions, maxSelectedOptions, options.length]
    );

    // A broken min/max config locks the control: it shows the error and can't be changed.
    const isReadOnly = isDisabled || configError !== null;

    const defaultOrderRaw = context.parameters.defaultOrder?.raw;
    const defaultOrder = useMemo(() => {
        const parsed = parseOrderedValue(defaultOrderRaw);
        const sanitized = sanitizeOrder(parsed, validValues);
        return sanitized.length > 0 ? sanitized : null;
    }, [defaultOrderRaw, validValues]);

    const hasInvalidDefaultOrder =
        !isLoadingOptions && countUnavailableValues(parseOrderedValue(defaultOrderRaw), validValues) > 0;

    const externalRaw = context.parameters.orderedValue.raw;
    const [selected, setSelected] = useState<number[]>(() =>
        sanitizeOrder(parseOrderedValue(externalRaw), validValues)
    );
    const committedRef = useRef<string>(serializeOrder(selected));
    const [hasUnavailableOptions, setHasUnavailableOptions] = useState<boolean>(
        () => countUnavailableValues(parseOrderedValue(externalRaw), validValues) > 0
    );

    // Sync with changes made outside the control, ignoring our own commits.
    useEffect(() => {
        const parsed = parseOrderedValue(externalRaw);
        const incoming = sanitizeOrder(parsed, validValues);
        const incomingSerialized = serializeOrder(incoming);
        setHasUnavailableOptions(countUnavailableValues(parsed, validValues) > 0);
        if (incomingSerialized === committedRef.current) {
            return;
        }
        committedRef.current = incomingSerialized;
        setSelected(incoming);
    }, [externalRaw, validValues]);

    // OrderAll: make sure every option is in the list, also after changes made outside
    // the control. Skipped when disabled so a read-only form never writes a value on its own.
    const isAutoCompleting = isOrderAll && !isDisabled && !isLoadingOptions;

    useEffect(() => {
        if (!isAutoCompleting) {
            return;
        }
        setSelected((current) => {
            const sanitized = sanitizeOrder(current, validValues);
            const normalized = resolveOrderAllSelection(sanitized, defaultOrder, naturalOrder);
            return areOrdersEqual(normalized, current) ? current : normalized;
        });
    }, [selected, isAutoCompleting, validValues, defaultOrder, naturalOrder]);

    // Saves the list completed above. User changes are saved by commit.
    useEffect(() => {
        if (!isAutoCompleting) {
            return;
        }
        const serialized = serializeOrder(selected);
        if (serialized !== committedRef.current) {
            committedRef.current = serialized;
            onOrderedValueChange(serialized);
        }
    }, [selected, isAutoCompleting, onOrderedValueChange]);

    // The UI always shows the new selection, but it's only saved when it's valid
    // (so the user can go below the minimum while swapping options).
    const commit = useCallback(
        (next: number[]) => {
            setSelected(next);
            if (!isOrderAll && !meetsMinimum(next.length, minSelectedOptions)) {
                return;
            }
            const serialized = serializeOrder(next);
            if (serialized !== committedRef.current) {
                committedRef.current = serialized;
                onOrderedValueChange(serialized);
            }
        },
        [onOrderedValueChange, minSelectedOptions, isOrderAll]
    );

    const limitReached = !isOrderAll && maxSelectedOptions > 0 && selected.length >= maxSelectedOptions;
    const belowMinimum = !isOrderAll && configError === null && !meetsMinimum(selected.length, minSelectedOptions);

    const selectedOptions = useMemo(() => mapSelectedToOptions(selected, options), [selected, options]);

    const handleToggle = useCallback(
        (value: number) => {
            if (isReadOnly) return;
            commit(toggleOption(selected, value, maxSelectedOptions));
        },
        [commit, selected, maxSelectedOptions, isReadOnly]
    );

    const handleRemove = useCallback(
        (value: number) => {
            if (isReadOnly) return;
            commit(removeOption(selected, value));
        },
        [commit, selected, isReadOnly]
    );

    const handleMoveUp = useCallback(
        (value: number) => {
            if (isReadOnly) return;
            commit(moveOptionUp(selected, value));
        },
        [commit, selected, isReadOnly]
    );

    const handleMoveDown = useCallback(
        (value: number) => {
            if (isReadOnly) return;
            commit(moveOptionDown(selected, value));
        },
        [commit, selected, isReadOnly]
    );

    const handleReorder = useCallback(
        (fromIndex: number, toIndex: number) => {
            if (isReadOnly) return;
            commit(moveOption(selected, fromIndex, toIndex));
        },
        [commit, selected, isReadOnly]
    );

    const handleReset = useCallback(() => {
        if (isReadOnly) return;
        commit(resolveResetOrder(selected, defaultOrder, naturalOrder));
    }, [commit, selected, defaultOrder, naturalOrder, isReadOnly]);

    const canReset =
        !isReadOnly &&
        selected.length > 0 &&
        !areOrdersEqual(selected, resolveResetOrder(selected, defaultOrder, naturalOrder));

    return {
        selectionMode,
        selectedOptions,
        options,
        limitReached,
        maxSelectedOptions,
        minSelectedOptions,
        belowMinimum,
        configError,
        showResetButton,
        showMoveButtons,
        fullWidth,
        isReadOnly,
        isLoadingOptions,
        hasInvalidDefaultOrder,
        // In OrderAll the missing values are just dropped, no notice needed.
        hasUnavailableOptions: !isOrderAll && hasUnavailableOptions,
        canReset,
        handleToggle,
        handleRemove,
        handleMoveUp,
        handleMoveDown,
        handleReorder,
        handleReset,
    };
};
