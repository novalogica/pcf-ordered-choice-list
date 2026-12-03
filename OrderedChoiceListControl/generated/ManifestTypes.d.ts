/*
*This is auto generated from the ControlManifest.Input.xml file
*/

// Define IInputs and IOutputs Type. They should match with ControlManifest.
export interface IInputs {
    orderedValue: ComponentFramework.PropertyTypes.StringProperty;
    choiceSource: ComponentFramework.PropertyTypes.Property;
    selectionMode: ComponentFramework.PropertyTypes.EnumProperty<"0" | "1">;
    maxSelectedOptions: ComponentFramework.PropertyTypes.WholeNumberProperty;
    minSelectedOptions: ComponentFramework.PropertyTypes.WholeNumberProperty;
    defaultOrder: ComponentFramework.PropertyTypes.StringProperty;
    showResetButton: ComponentFramework.PropertyTypes.TwoOptionsProperty;
    showMoveButtons: ComponentFramework.PropertyTypes.TwoOptionsProperty;
    fullWidth: ComponentFramework.PropertyTypes.TwoOptionsProperty;
}
export interface IOutputs {
    orderedValue?: string;
    choiceSource?: any;
}
