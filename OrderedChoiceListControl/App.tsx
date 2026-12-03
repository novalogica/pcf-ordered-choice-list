import * as React from "react";
import { IInputs } from "./generated/ManifestTypes";
import { FluentProvider, webLightTheme } from "@fluentui/react-components";
import { PCFContext } from "./context/pcf-context";
import OrderedChoiceList from "./components/OrderedChoiceList";

interface IProps {
    context: ComponentFramework.Context<IInputs>;
    onOrderedValueChange: (value: string) => void;
}

export const App = ({ context, onOrderedValueChange }: IProps) => {
    return (
        <FluentProvider theme={webLightTheme} style={{ width: "100%" }}>
            <PCFContext.Provider value={{ context }}>
                <OrderedChoiceList onOrderedValueChange={onOrderedValueChange} />
            </PCFContext.Provider>
        </FluentProvider>
    );
};
