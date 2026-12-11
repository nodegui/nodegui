import { randomUUID } from 'crypto';
import postcss from 'postcss';
import nodeguiAutoPrefixer from 'postcss-nodegui-autoprefixer';
import { QWidget, QWidgetSignals } from '../../QtWidgets/QWidget';
export class StyleSheet {
    static create(cssString: string): string {
        try {
            return postcss([nodeguiAutoPrefixer()]).process(cssString).css;
        } catch (err) {
            console.error(err);
            return '';
        }
    }
}

// Names widgets that have no objectName, for their inline style to select on.
// A style's `#name` also selects any widget inside with that name, so names
// must not repeat within the process. A counter is enough for that, and costs
// far less than generating a random id per widget. The random prefix keeps a
// second copy of this module (say, one bundled and one not) from giving out
// the same names.
const styleIdPrefix = `nodegui_${randomUUID().slice(0, 8)}_`;
let lastStyleId = 0;

export function prepareInlineStyleSheet<Signals extends QWidgetSignals>(
    widget: QWidget<Signals>,
    rawStyle: string,
): string {
    const inlineStyle = StyleSheet.create(rawStyle);
    // Make sure to not calculate ObjectName in the same pass of event loop as other props (incase of react) since the order will matter in that case
    // So doing it in multiple passes of event loop allows objectName to be set before using it. The above await solves it.
    let cssId = widget.objectName();
    if (!cssId) {
        cssId = `${styleIdPrefix}${++lastStyleId}`;
        widget.setObjectName(cssId);
    }
    return `
      #${cssId} {
        ${inlineStyle}
      }
  `;
}
