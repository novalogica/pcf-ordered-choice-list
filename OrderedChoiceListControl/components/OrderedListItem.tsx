import * as React from "react";
import { Button, Text, Tooltip } from "@fluentui/react-components";
import { ArrowDownRegular, ArrowUpRegular, DismissRegular, ReOrderDotsVerticalRegular } from "@fluentui/react-icons";
import { ChoiceOption } from "../interfaces/ChoiceOption";
import { DropPosition } from "../lib/orderedList";

interface IProps {
    option: ChoiceOption;
    index: number;
    total: number;
    interactive: boolean;
    isLast: boolean;
    isDragging: boolean;
    dropIndicator: DropPosition | null;
    showMoveButtons: boolean;
    showRemoveButton: boolean;
    rowAriaLabel: string;
    moveUpLabel: string;
    moveDownLabel: string;
    removeLabel: string;
    onRemove: () => void;
    onMoveUp: () => void;
    onMoveDown: () => void;
    onDragStart: (event: React.DragEvent<HTMLDivElement>) => void;
    onDragOver: (event: React.DragEvent<HTMLDivElement>) => void;
    onDrop: (event: React.DragEvent<HTMLDivElement>) => void;
    onDragEnd: () => void;
}

const classNames = (...names: (string | false)[]): string => names.filter(Boolean).join(" ");

const OrderedListItem = ({
    option,
    index,
    total,
    interactive,
    isLast,
    isDragging,
    dropIndicator,
    showMoveButtons,
    showRemoveButton,
    rowAriaLabel,
    moveUpLabel,
    moveDownLabel,
    removeLabel,
    onRemove,
    onMoveUp,
    onMoveDown,
    onDragStart,
    onDragOver,
    onDrop,
    onDragEnd,
}: IProps) => {
    const hasAnyAction = showMoveButtons || showRemoveButton;

    // Without move buttons, the row is focusable and reorders with Alt+Up/Down.
    const onRowKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
        if (!interactive || showMoveButtons || !event.altKey) {
            return;
        }
        if (event.key === "ArrowUp") {
            event.preventDefault();
            onMoveUp();
        } else if (event.key === "ArrowDown") {
            event.preventDefault();
            onMoveDown();
        }
    };

    return (
        <div className="ocl-item">
            {dropIndicator === "before" && (
                <div className="ocl-drop-indicator ocl-drop-indicator--before" />
            )}
            <div
                className={classNames(
                    "ocl-row",
                    isLast && "ocl-row--last",
                    interactive && "ocl-row--interactive",
                    isDragging && "ocl-row--dragging"
                )}
                role="listitem"
                aria-label={rowAriaLabel}
                aria-disabled={!interactive || undefined}
                tabIndex={interactive && !showMoveButtons ? 0 : undefined}
                draggable={interactive}
                onDragStart={onDragStart}
                onDragOver={onDragOver}
                onDrop={onDrop}
                onDragEnd={onDragEnd}
                onKeyDown={onRowKeyDown}
            >
                <span
                    className={classNames("ocl-drag-handle", !interactive && "ocl-drag-handle--hidden")}
                    aria-hidden="true"
                >
                    {interactive && <ReOrderDotsVerticalRegular fontSize={18} />}
                </span>
                <span className="ocl-position" aria-hidden="true">
                    {index + 1}
                </span>
                <Text className="ocl-label">{option.label}</Text>
                {interactive && hasAnyAction && (
                    <div className="ocl-actions" draggable={false}>
                        {showMoveButtons && (
                            <Button
                                size="small"
                                appearance="subtle"
                                icon={<ArrowUpRegular />}
                                disabled={index === 0}
                                onClick={onMoveUp}
                                aria-label={moveUpLabel}
                            />
                        )}
                        {showMoveButtons && (
                            <Button
                                size="small"
                                appearance="subtle"
                                icon={<ArrowDownRegular />}
                                disabled={index === total - 1}
                                onClick={onMoveDown}
                                aria-label={moveDownLabel}
                            />
                        )}
                        {showRemoveButton && (
                            <Tooltip content={removeLabel} relationship="label" withArrow>
                                <Button
                                    size="small"
                                    appearance="subtle"
                                    icon={<DismissRegular />}
                                    onClick={onRemove}
                                    aria-label={removeLabel}
                                />
                            </Tooltip>
                        )}
                    </div>
                )}
            </div>
            {dropIndicator === "after" && (
                <div className="ocl-drop-indicator ocl-drop-indicator--after" />
            )}
        </div>
    );
};

export default OrderedListItem;
