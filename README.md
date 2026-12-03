# Ordered Choice List

A PCF control for model-driven apps that lets users pick options from a Choice column and **put them in order**. Use it for priorities, preferences or rankings, where a regular Choice or Choices column can't keep the order.

<img src="docs/demo.gif" width="452" alt="Choosing options, dragging one to the top, moving one down and resetting the order">

## Why

A Choices (multi-select) column remembers *which* options were picked, but not *in what order*. If you need "first choice, second choice, third choice", you normally end up with one column per position.

This control solves that with two columns:

- a **Choice or Choices column**, which only provides the list of options (the control never changes its value);
- a **text column**, where the control saves the selected option values in order, e.g. `857620002,857620000,857620001`.

Because the saved values are the option *values* (not labels), renaming or translating the options doesn't break existing records.

## Two modes

<table>
  <tr>
    <th>Select and Order</th>
    <th>Order All Options</th>
  </tr>
  <tr>
    <td valign="top"><img src="docs/select-and-order.png" width="382" alt="Select and Order mode with a dropdown, three selected options, and move and remove buttons"></td>
    <td valign="top"><img src="docs/order-all-options.png" width="382" alt="Order All Options mode with four ordered options and move buttons"></td>
  </tr>
  <tr>
    <td valign="top">Users pick only the options they want from a dropdown, then put them in order. You can set a minimum and a maximum number of options.</td>
    <td valign="top">Every option is always in the list. Users only change the order. Good for full rankings.</td>
  </tr>
</table>

In **Select and Order** mode, options are added and removed from the dropdown:

<img src="docs/choose-options.png" width="394" alt="Dropdown open with Primary, Bill To and Ship To checked and Other unchecked">

## Features

- Reorder by **drag and drop**, with the **up/down buttons**, or with **`Alt+ArrowUp` / `Alt+ArrowDown`** when the buttons are hidden.
- Optional **minimum and maximum** number of selected options.
- Optional **default order**, used by the "Reset order" button and as the starting order in Order All Options mode.
- **Read-only** when the field or the form is disabled.
- Clear messages when something is wrong (see [Messages](#messages)).
- Built with Fluent UI v9, so it looks like the rest of the model-driven app.


## Setup

### 1. Prepare the columns

On the table where you want to use the control you need:

| Column | Type | Notes |
|---|---|---|
| Ordered value | Single line of text | Saves the order. See [Column length](#column-length) for the maximum length. |
| Choice source | Choice or Choices | Provides the options. You can reuse an existing Choice column or create one that uses a global choice. |

### 2. Add the control to the form

1. Open the form in the form designer and select the **text column** (Ordered value).
2. In the properties pane, go to **Components** > **+ Component** and choose **Ordered Choice List**.
3. Set **Choice Source** to your Choice or Choices column.
4. Set the other properties you need (see the table below) and select **Done**.
5. **Save and publish** the form.

### Properties

| Property | Type | Description |
|---|---|---|
| Ordered Value | Single Line of Text (bound, required) | Column where the order is saved. |
| Choice Source | Choice or Choices (bound, required) | Column used to get the available options. Its value is never changed. |
| Selection Mode | Enum | `Select and Order` (default) or `Order All Options`. |
| Minimum Selected Options | Whole Number | `0` means no minimum. Ignored in Order All Options mode. |
| Maximum Selected Options | Whole Number | `0` means no limit. Ignored in Order All Options mode. |
| Default Order | Text | Comma-separated option values, e.g. `857620002,857620001`. If empty, the Choice order is used. |
| Show Reset Button | Yes/No | Shows the "Reset order" button. Default: Yes. |
| Show Move Buttons | Yes/No | Shows the move up/down buttons. Default: Yes. |
| Full Width | Yes/No | Uses the full width of the form column. Default: No (at most 720px wide). |

## Messages

The control tells the user (or the maker) when something needs attention:

<table>
  <tr>
    <td valign="top" width="50%">
      <strong>Below the minimum</strong><br>
      The selection isn't saved until the minimum is reached.<br><br>
      <img src="docs/below-minimum.png" width="382" alt="Error: Select at least 2 options (1 selected)">
    </td>
    <td valign="top" width="50%">
      <strong>Maximum reached</strong><br>
      The other options are disabled in the dropdown until one is removed.<br><br>
      <img src="docs/maximum-reached.png" width="382" alt="Info: Maximum reached. Deselect an option to choose another.">
    </td>
  </tr>
  <tr>
    <td valign="top">
      <strong>Options no longer available</strong><br>
      A saved value was removed from the Choice. It's dropped from the list.<br><br>
      <img src="docs/unavailable-options.png" width="382" alt="Info: Some previously selected options are no longer available and were removed.">
    </td>
    <td valign="top">
      <strong>Read-only</strong><br>
      When the field or form is disabled, the order is shown without any controls.<br><br>
      <img src="docs/read-only.png" width="382" alt="Read-only list with three ordered options and no buttons">
    </td>
  </tr>
  <tr>
    <td valign="top">
      <strong>Invalid configuration</strong><br>
      The minimum is greater than the maximum, or than the number of options. 
      The control is locked until the configuration is fixed.<br><br>
      <img src="docs/config-error.png" width="382" alt="Error: Minimum selected options cannot be greater than the maximum.">
    </td>
    <td valign="top">
      <strong>Invalid default order</strong><br>
      The Default Order property has values that don't exist in the Choice. They are ignored.<br><br>
      <img src="docs/invalid-default-order.png" width="382" alt="Warning: Default order contains values that don't exist in the Choice.">
    </td>
  </tr>
</table>

## Notes

### Column length

Each saved value takes about 10 characters (e.g. `857620002,`). Make sure the maximum length of the Ordered Value column fits all the options in the Choice. The default of 100 characters is only enough for about 10 options.

### Other things to know

- **Order All Options**: when the saved value is empty or is missing options, the control fills it in when the record opens. This marks the form as changed.
- **Touch devices**: drag and drop needs a mouse. Keep the move buttons visible if the form is used on touch screens.
- **Using the value elsewhere** (views, Power Automate, reports): the column holds the option values in order, separated by commas. Split it by `,` to get each position.
- Labels are only available in English.



## Deploy

To push the control from source to your own environment (for development and testing):

1. Create an authentication profile:
   ```bash
   pac auth create --url https://xyz.crm.dynamics.com
   ```
2. If you already have profiles, list them and select the one you want:
   ```bash
   pac auth list
   pac auth select --index <index of the profile>
   ```
3. Push the control:
   ```bash
   pac pcf push -pp <your publisher prefix>
   ```

## License

[MIT](LICENSE)
