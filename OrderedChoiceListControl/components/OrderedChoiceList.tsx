import * as React from "react";
import { useContext, useMemo, useState } from "react";
import {
    Button,
    Dropdown,
    Option,
    OptionOnSelectData,
    SelectionEvents,
    Text,
    Tooltip,
} from "@fluentui/react-components";
import {
    ArrowCounterclockwiseRegular,
    ErrorCircleRegular,
    InfoRegular,
    WarningRegular,
    TextBulletListLtrRegular,
} from "@fluentui/react-icons";
import { computeDropIndex, DropPosition } from "../lib/orderedList";
import { PCFContext } from "../context/pcf-context";
import { useOrderedChoiceList } from "../hook/useOrderedChoiceList";
import OrderedListItem from "./OrderedListItem";

interface IProps {
    onOrderedValueChange: (value: string) => void;
}

const formatTemplate = (template: string, values: Record<string, string | number>): string =>
    Object.entries(values).reduce((result, [key, value]) => result.replace(`{${key}}`, String(value)), template);

const OrderedChoiceList = ({ onOrderedValueChange }: IProps) => {
    const { context } = useContext(PCFContext);
    const [dragIndex, setDragIndex] = useState<number | null>(null);
    const [dropTarget, setDropTarget] = useState<{ index: number; position: DropPosition } | null>(null);

    const {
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
        hasUnavailableOptions,
        canReset,
        handleToggle,
        handleRemove,
        handleMoveUp,
        handleMoveDown,
        handleReorder,
        handleReset,
    } = useOrderedChoiceList({ context, onOrderedValueChange });

    const interactive = !isReadOnly;
    const isSelectAndOrder = selectionMode === "SelectAndOrder";

    const getString = (key: string, fallback: string) => {
        const value = context.resources.getString(key);
        return value && value !== key ? value : fallback;
    };

    const addPlaceholder = getString("add-option-placeholder", "Choose options");
    const loadingLabel = getString("options-loading-label", "Loading options...");
    const resetLabel = getString("reset-order-label", "Reset order");
    const resetTooltip = getString("reset-order-tooltip", "Reset to the default order");
    const emptyLabel = isSelectAndOrder
        ? getString("empty-state-label", "No options selected")
        : getString("no-options-available-label", "No options available");
    const emptyHint = getString("empty-state-hint", "Choose options above to build the priority order.");
    const limitLabel = getString("limit-reached-label", "Maximum reached. Deselect an option to choose another.");
    const keyboardReorderHint = getString("keyboard-reorder-hint", "Press Alt+ArrowUp or Alt+ArrowDown to reorder.");
    const countTemplate = getString("selected-count-label", "{count} of {max} selected");
    const countTemplateUnbounded = getString("selected-count-label-unbounded", "{count} selected");
    const dragHintLabel = getString("drag-hint-label", "Drag items to reorder");
    const unavailableNotice = getString(
        "unavailable-options-notice",
        "Some previously selected options are no longer available and were removed."
    );
    const moveUpTemplate = getString("move-up-label", "Move {label} up");
    const moveDownTemplate = getString("move-down-label", "Move {label} down");
    const removeTemplate = getString("remove-label", "Remove {label}");
    const positionTemplate = getString("row-position-label", "Position {position}: {label}");
    const belowMinimumTemplate = getString(
        "below-minimum-label",
        "Select at least {min} options ({count} selected)."
    );
    const invalidDefaultOrderLabel = getString(
        "config-error-invalid-default-order",
        "Default order contains values that don't exist in the Choice."
    );
    const configErrorMinGreaterThanMaxLabel = getString(
        "config-error-min-greater-than-max",
        "Minimum selected options cannot be greater than the maximum."
    );
    const configErrorMinGreaterThanAvailableLabel = getString(
        "config-error-min-greater-than-available",
        "Minimum selected options cannot be greater than the number of available options."
    );

    const countLabel = formatTemplate(maxSelectedOptions > 0 ? countTemplate : countTemplateUnbounded, {
        count: selectedOptions.length,
        max: maxSelectedOptions,
    });

    const belowMinimumLabel = formatTemplate(belowMinimumTemplate, {
        min: minSelectedOptions,
        count: selectedOptions.length,
    });

    const configErrorLabel =
        configError === "min-greater-than-max"
            ? configErrorMinGreaterThanMaxLabel
            : configError === "min-greater-than-available"
              ? configErrorMinGreaterThanAvailableLabel
              : null;

    const onOptionSelect = (_event: SelectionEvents, data: OptionOnSelectData) => {
        const value = Number(data.optionValue);
        if (!Number.isNaN(value)) {
            handleToggle(value);
        }
    };

    const clearDragState = () => {
        setDragIndex(null);
        setDropTarget(null);
    };

    const handleDragStart = (index: number) => (event: React.DragEvent<HTMLDivElement>) => {
        if (!interactive) return;
        setDragIndex(index);
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", String(index));
    };

    const handleDragOver = (index: number) => (event: React.DragEvent<HTMLDivElement>) => {
        if (!interactive || dragIndex === null) return;
        event.preventDefault();
        if (dragIndex === index) {
            setDropTarget(null);
            return;
        }
        const bounds = event.currentTarget.getBoundingClientRect();
        const position: DropPosition = event.clientY - bounds.top < bounds.height / 2 ? "before" : "after";
        setDropTarget({ index, position });
    };

    const handleDrop = (index: number) => (event: React.DragEvent<HTMLDivElement>) => {
        if (!interactive || dragIndex === null) return;
        event.preventDefault();
        if (dragIndex !== index && dropTarget) {
            handleReorder(dragIndex, computeDropIndex(dragIndex, dropTarget.index, dropTarget.position));
        }
        clearDragState();
    };

    const hasSelection = selectedOptions.length > 0;
    const selectedValues = useMemo(() => new Set(selectedOptions.map((option) => option.value)), [selectedOptions]);
    const dropdownDisabled = !interactive || options.length === 0;
    const rootClassName = fullWidth ? "ocl-root ocl-root--full-width" : "ocl-root";

    if (isLoadingOptions) {
        return (
            <div className={rootClassName}>
                <Text size={200}>{loadingLabel}</Text>
            </div>
        );
    }

    return (
        <div className={rootClassName}>
            {interactive && isSelectAndOrder && (
                <div className="ocl-header">
                    <Dropdown
                        className="ocl-dropdown"
                        placeholder={addPlaceholder}
                        aria-label={addPlaceholder}
                        disabled={dropdownDisabled}
                        multiselect
                        value=""
                        selectedOptions={Array.from(selectedValues, String)}
                        onOptionSelect={onOptionSelect}
                    >
                        {options.map((option) => (
                            <Option
                                key={option.value}
                                value={String(option.value)}
                                text={option.label}
                                disabled={limitReached && !selectedValues.has(option.value)}
                            >
                                {option.label}
                            </Option>
                        ))}
                    </Dropdown>
                </div>
            )}

            {(configErrorLabel || hasInvalidDefaultOrder) && (
                <div className="ocl-config-notices">
                    {configErrorLabel && (
                        <div className="ocl-notice ocl-notice--error" role="alert">
                            <ErrorCircleRegular className="ocl-notice-icon" fontSize={16} />
                            <Text size={200}>{configErrorLabel}</Text>
                        </div>
                    )}
                    {hasInvalidDefaultOrder && (
                        <div className="ocl-notice ocl-notice--warning" role="status">
                            <WarningRegular className="ocl-notice-icon" fontSize={16} />
                            <Text size={200}>{invalidDefaultOrderLabel}</Text>
                        </div>
                    )}
                </div>
            )}

            {interactive && belowMinimum && (
                <div className="ocl-notice ocl-notice--error" role="alert">
                    <ErrorCircleRegular className="ocl-notice-icon" fontSize={16} />
                    <Text size={200}>{belowMinimumLabel}</Text>
                </div>
            )}

            {interactive && !configError && limitReached && (
                <div className="ocl-notice" role="status">
                    <InfoRegular className="ocl-notice-icon" fontSize={16} />
                    <Text size={200}>{limitLabel}</Text>
                </div>
            )}

            {hasUnavailableOptions && (
                <div className="ocl-notice" role="status">
                    <InfoRegular className="ocl-notice-icon" fontSize={16} />
                    <Text size={200}>{unavailableNotice}</Text>
                </div>
            )}

            <div className="ocl-panel">
                {interactive && hasSelection && (
                    <div className="ocl-meta-row">
                        {isSelectAndOrder && (
                            <Text size={200} className="ocl-count-label">
                                {countLabel}
                            </Text>
                        )}
                        {selectedOptions.length > 1 && (
                            <Text size={200} className="ocl-drag-hint">
                                {dragHintLabel}
                            </Text>
                        )}
                    </div>
                )}

                {hasSelection ? (
                    <div className="ocl-list" role="list" aria-disabled={!interactive || undefined}>
                        {selectedOptions.map((option, index) => {
                            const baseAriaLabel = formatTemplate(positionTemplate, {
                                position: index + 1,
                                label: option.label,
                            });
                            return (
                                <OrderedListItem
                                    key={option.value}
                                    option={option}
                                    index={index}
                                    total={selectedOptions.length}
                                    interactive={interactive}
                                    isLast={index === selectedOptions.length - 1}
                                    isDragging={dragIndex === index}
                                    dropIndicator={
                                        dropTarget && dropTarget.index === index ? dropTarget.position : null
                                    }
                                    showMoveButtons={showMoveButtons}
                                    showRemoveButton={isSelectAndOrder}
                                    rowAriaLabel={
                                        interactive && !showMoveButtons
                                            ? `${baseAriaLabel} ${keyboardReorderHint}`
                                            : baseAriaLabel
                                    }
                                    moveUpLabel={formatTemplate(moveUpTemplate, { label: option.label })}
                                    moveDownLabel={formatTemplate(moveDownTemplate, { label: option.label })}
                                    removeLabel={formatTemplate(removeTemplate, { label: option.label })}
                                    onRemove={() => handleRemove(option.value)}
                                    onMoveUp={() => handleMoveUp(option.value)}
                                    onMoveDown={() => handleMoveDown(option.value)}
                                    onDragStart={handleDragStart(index)}
                                    onDragOver={handleDragOver(index)}
                                    onDrop={handleDrop(index)}
                                    onDragEnd={clearDragState}
                                />
                            );
                        })}
                    </div>
                ) : (
                    <div className="ocl-empty">
                        <TextBulletListLtrRegular className="ocl-empty-icon" fontSize={24} />
                        <Text className="ocl-empty-title">{emptyLabel}</Text>
                        {interactive && isSelectAndOrder && (
                            <Text size={200} className="ocl-empty-hint">
                                {emptyHint}
                            </Text>
                        )}
                    </div>
                )}

                {interactive && showResetButton && hasSelection && (
                    <div className="ocl-footer">
                        <Tooltip content={resetTooltip} relationship="description" withArrow>
                            <Button
                                appearance="transparent"
                                size="small"
                                icon={<ArrowCounterclockwiseRegular />}
                                disabled={!canReset}
                                onClick={handleReset}
                            >
                                {resetLabel}
                            </Button>
                        </Tooltip>
                    </div>
                )}
            </div>
        </div>
    );
};

export default OrderedChoiceList;
