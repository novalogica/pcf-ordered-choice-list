import { IInputs, IOutputs } from "./generated/ManifestTypes";
import * as React from "react";
import { App } from "./App";

export class OrderedChoiceListControl implements ComponentFramework.ReactControl<IInputs, IOutputs> {
    private notifyOutputChanged!: () => void;
    private orderedValue: string | null = null;

    public init(context: ComponentFramework.Context<IInputs>, notifyOutputChanged: () => void): void {
        this.notifyOutputChanged = notifyOutputChanged;
        this.orderedValue = context.parameters.orderedValue.raw;
    }

    // Created once so React sees a stable callback across updateView calls.
    private readonly onOrderedValueChange = (value: string): void => {
        this.orderedValue = value;
        this.notifyOutputChanged();
    };

    public updateView(context: ComponentFramework.Context<IInputs>): React.ReactElement {
        return React.createElement(App, {
            context,
            onOrderedValueChange: this.onOrderedValueChange,
        });
    }

    public getOutputs(): IOutputs {
        return {
            orderedValue: this.orderedValue ?? undefined,
        };
    }

    public destroy(): void {
        // No manual DOM/event cleanup required for this virtual control.
    }
}
