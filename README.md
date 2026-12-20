# Sensor Fit

Calibrate a linear sensor from measured reference pairs. Inspect residuals and export a C function for a microcontroller.

**[Download ZIP](https://github.com/Gopalrathod93/sensor-fit/archive/refs/heads/main.zip)** · Extract the folder and open **`index.html`** in a modern browser. All calculations run locally. No account, server or package install is needed.

## Try the example

Paste one raw reading and one reference value per line, separated by a comma. Change a reference and see how the residuals and R² respond.

Edit the inputs to recalculate. Use **Reset example** to restore the defaults. Save changes before closing the tab. The export button downloads the current result.

## How it works

Ordinary least squares fits reference = slope × raw + intercept. RMSE uses all observations. A constant reference has no defined R². The fitted line is a model of the provided range and may be inaccurate outside it.

## Development

- `core.js` contains the calculation logic without browser dependencies.
- `app.js` handles input, rendering and export. The page loads both scripts directly.
- Run `node --test test.cjs` with Node.js 20 or newer to check the calculation examples and edge cases.

Built with AI assistance. [Explore the full collection](https://github.com/Gopalrathod93#projects).
