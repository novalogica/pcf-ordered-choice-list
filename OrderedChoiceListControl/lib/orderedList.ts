import { ChoiceOption } from "../interfaces/ChoiceOption";

// choiceSource can be bound to either type. Both have the same attributes.Options,
// only raw is different, so we never read raw.
export type ChoiceSourceProperty =
    | ComponentFramework.PropertyTypes.OptionSetProperty
    | ComponentFramework.PropertyTypes.MultiSelectOptionSetProperty;

// undefined = metadata not loaded yet, [] = loaded with no options.
export function getAvailableChoiceOptions(
    source: ChoiceSourceProperty | undefined
): ComponentFramework.PropertyHelper.OptionMetadata[] | undefined {
    return source?.attributes?.Options;
}

// 0 means "no limit". Empty, negative or invalid values also return 0.
export function parseWholeNumberSetting(raw: number | string | null | undefined): number {
    const value = Number(raw ?? 0);
    if (!Number.isFinite(value) || value <= 0) {
        return 0;
    }
    return Math.trunc(value);
}

export type ConfigError = "min-greater-than-max" | "min-greater-than-available" | null;

export function resolveConfigError(
    minSelectedOptions: number,
    maxSelectedOptions: number,
    availableOptionsCount: number
): ConfigError {
    if (maxSelectedOptions > 0 && minSelectedOptions > maxSelectedOptions) {
        return "min-greater-than-max";
    }
    if (minSelectedOptions > availableOptionsCount) {
        return "min-greater-than-available";
    }
    return null;
}

export function meetsMinimum(selectedCount: number, minSelectedOptions: number): boolean {
    return minSelectedOptions <= 0 || selectedCount >= minSelectedOptions;
}

// Saved format is "1,2,3".
export function parseOrderedValue(raw: string | null | undefined): number[] {
    if (!raw) {
        return [];
    }
    return raw
        .split(",")
        .map((entry) => entry.trim())
        .filter((entry) => entry.length > 0)
        .map((entry) => Number(entry))
        .filter((value): value is number => Number.isFinite(value));
}

// Removes duplicates and values that don't exist in the Choice.
export function sanitizeOrder(values: number[], validValues: ReadonlySet<number>): number[] {
    const seen = new Set<number>();
    const result: number[] = [];

    for (const value of values) {
        if (validValues.has(value) && !seen.has(value)) {
            seen.add(value);
            result.push(value);
        }
    }

    return result;
}

export function serializeOrder(values: number[]): string {
    return values.join(",");
}

export function areOrdersEqual(a: number[], b: number[]): boolean {
    if (a.length !== b.length) {
        return false;
    }
    return a.every((value, index) => value === b[index]);
}

function addOption(values: number[], value: number, maxSelectedOptions: number): number[] {
    if (values.includes(value)) {
        return values;
    }
    if (maxSelectedOptions > 0 && values.length >= maxSelectedOptions) {
        return values;
    }
    return [...values, value];
}

export function removeOption(values: number[], value: number): number[] {
    return values.filter((current) => current !== value);
}

export function toggleOption(values: number[], value: number, maxSelectedOptions: number): number[] {
    return values.includes(value) ? removeOption(values, value) : addOption(values, value, maxSelectedOptions);
}

export function moveOption(values: number[], fromIndex: number, toIndex: number): number[] {
    if (
        fromIndex === toIndex ||
        fromIndex < 0 ||
        fromIndex >= values.length ||
        toIndex < 0 ||
        toIndex >= values.length
    ) {
        return values;
    }

    const copy = [...values];
    const [moved] = copy.splice(fromIndex, 1);
    copy.splice(toIndex, 0, moved);
    return copy;
}

export function moveOptionUp(values: number[], value: number): number[] {
    const index = values.indexOf(value);
    if (index <= 0) {
        return values;
    }
    return moveOption(values, index, index - 1);
}

export function moveOptionDown(values: number[], value: number): number[] {
    const index = values.indexOf(value);
    if (index === -1 || index >= values.length - 1) {
        return values;
    }
    return moveOption(values, index, index + 1);
}

// Reorders only the selected values, using defaultOrder or the Choice's own order.
export function resolveResetOrder(
    currentSelection: number[],
    defaultOrder: number[] | null,
    naturalOrder: number[]
): number[] {
    const reference = defaultOrder && defaultOrder.length > 0 ? defaultOrder : naturalOrder;
    const selectionSet = new Set(currentSelection);
    const ordered = reference.filter((value) => selectionSet.has(value));

    const orderedSet = new Set(ordered);
    const remainder = currentSelection.filter((value) => !orderedSet.has(value));

    return [...ordered, ...remainder];
}

export function getNaturalOrder(options: ChoiceOption[]): number[] {
    return options.map((option) => option.value);
}

export type SelectionMode = "SelectAndOrder" | "OrderAll";

// Enum raw value: "0" = SelectAndOrder (default), "1" = OrderAll.
export function parseSelectionMode(raw: string | null | undefined): SelectionMode {
    return raw === "1" ? "OrderAll" : "SelectAndOrder";
}

// Keeps the current order and appends the missing options (defaultOrder first, then Choice order).
export function resolveOrderAllSelection(
    sanitizedPersisted: number[],
    defaultOrder: number[] | null,
    naturalOrder: number[]
): number[] {
    const preferredOrder =
        defaultOrder && defaultOrder.length > 0
            ? [...defaultOrder, ...naturalOrder.filter((value) => !defaultOrder.includes(value))]
            : naturalOrder;

    const present = new Set(sanitizedPersisted);
    const appended = preferredOrder.filter((value) => !present.has(value));
    return [...sanitizedPersisted, ...appended];
}

export function mapSelectedToOptions(selected: number[], options: ChoiceOption[]): ChoiceOption[] {
    const byValue = new Map(options.map((option) => [option.value, option]));
    return selected
        .map((value) => byValue.get(value))
        .filter((option): option is ChoiceOption => option !== undefined);
}

export type DropPosition = "before" | "after";

// Converts "drop before/after row N" into the toIndex used by moveOption.
export function computeDropIndex(fromIndex: number, targetIndex: number, position: DropPosition): number {
    if (position === "before") {
        return fromIndex < targetIndex ? targetIndex - 1 : targetIndex;
    }
    return fromIndex < targetIndex ? targetIndex : targetIndex + 1;
}

// Counts saved values that no longer exist in the Choice.
export function countUnavailableValues(values: number[], validValues: ReadonlySet<number>): number {
    const seen = new Set<number>();
    let count = 0;
    for (const value of values) {
        if (!validValues.has(value) && !seen.has(value)) {
            seen.add(value);
            count++;
        }
    }
    return count;
}
