// LICENSE : MIT
"use strict";
import { RuleHelper, IgnoreNodeManager } from "textlint-rule-helper";
import { splitAST, SentenceSplitterSyntax } from "sentence-splitter";

const defaultOptions = {
    interval: 2,
    // If it is `true`, does not compare sentences between different list items
    allowList: false
};
const PointingPattern = /[、,]/;

// conjunction
/**
 * get first node value
 * @param node
 * @returns {string}
 */
function getFirstPhrase(node) {
    if (!PointingPattern.test(node.value)) {
        return "";
    }
    const phrases = node.value.split(PointingPattern);
    if (phrases.length > 0) {
        return phrases[0].trim();
    }
    return "";
}

module.exports = function (context, options = {}) {
    options = Object.assign({}, defaultOptions, options);
    const helper = new RuleHelper(context);
    const ignoreNodeManager = new IgnoreNodeManager();
    const { Syntax, getSource, report, RuleError } = context;
    let previousPhases = [];
    let useDuplicatedPhase = false;
    const addUsedPhase = (phase) => {
        // Add first item
        previousPhases.unshift(phase);
        // slice by interval
        // max limit `interval`
        previousPhases = previousPhases.slice(0, options.interval);
    };
    return {
        // reset count
        [Syntax.Header]() {
            previousPhases = [];
        },
        [Syntax.HorizontalRule]() {
            previousPhases = [];
        },
        // reset count between list items, and between a list and the text around it
        [Syntax.ListItem]() {
            if (options.allowList) {
                previousPhases = [];
            }
        },
        [Syntax.ListItemExit]() {
            if (options.allowList) {
                previousPhases = [];
            }
        },
        [Syntax.Paragraph](node) {
            // FIXME: linkReference should be defined in TxtAST.
            const ignoreTypes = [
                Syntax.Code,
                Syntax.Link,
                "linkReference",
                Syntax.Image,
                Syntax.BlockQuote,
                Syntax.Emphasis
            ];
            if (helper.isChildNode(node, ignoreTypes)) {
                return;
            }
            ignoreNodeManager.ignoreChildrenByTypes(node, ignoreTypes);
            const sentences = splitAST(node).children.filter((sentence) => {
                return sentence.type === SentenceSplitterSyntax.Sentence;
            });
            sentences.forEach((sentence) => {
                const firstChild = sentence.children[0];
                if (!firstChild) {
                    return addUsedPhase("");
                }
                if (firstChild.type !== Syntax.Str) {
                    return addUsedPhase("");
                }
                const phrase = getFirstPhrase(firstChild);
                // add first item
                if (phrase.length === 0) {
                    return addUsedPhase("");
                }
                if (previousPhases.indexOf(phrase) !== -1) {
                    useDuplicatedPhase = true;
                }
                if (useDuplicatedPhase) {
                    // adjust index
                    // if  "また、[import, a.js](a.js)" then originalIndex is used.
                    // if "[import, binary-example.js](src/binary-example.js)" then  originalIndex is undefined.
                    if (!ignoreNodeManager.isIgnoredIndex(firstChild.range[0])) {
                        report(firstChild, new RuleError(`Don't repeat "${phrase}" in ${options.interval} phrases`));
                    }
                    useDuplicatedPhase = false;
                }
                addUsedPhase(phrase);
            });
        }
    };
};
