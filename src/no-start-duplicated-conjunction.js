// LICENSE : MIT
"use strict";
import { RuleHelper, IgnoreNodeManager } from "textlint-rule-helper";
import { splitAST, SentenceSplitterSyntax } from "sentence-splitter";

const defaultOptions = {
    interval: 2,
    // If it is `true`, does not compare the beginnings of the items in a list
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
    // phrases of the previous sentences in the same text
    let previousPhases = [];
    // phrases at the beginning of the previous items, for each list that contains the current node
    const listItemPhases = [];
    const addUsedPhase = (phases, phase) => {
        // Add first item
        phases.unshift(phase);
        // slice by interval
        // max limit `interval`
        phases.splice(options.interval);
    };
    /**
     * Return true if the paragraph is the beginning of a list item
     */
    const isBeginningOfListItem = (node) => {
        return node.parent?.type === Syntax.ListItem && node.parent.children[0] === node;
    };
    return {
        // reset count
        [Syntax.Header]() {
            previousPhases = [];
        },
        [Syntax.HorizontalRule]() {
            previousPhases = [];
        },
        // A list has two kinds of text:
        // - The beginnings of the items, which are read in order
        // - The sentences in an item, which are not connected to the sentences in another item
        // Compare each of them separately
        [Syntax.List]() {
            listItemPhases.push([]);
        },
        [Syntax.ListExit]() {
            listItemPhases.pop();
            previousPhases = [];
        },
        [Syntax.ListItem]() {
            previousPhases = [];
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
            sentences.forEach((sentence, index) => {
                const phasesList = [previousPhases];
                if (!options.allowList && index === 0 && isBeginningOfListItem(node)) {
                    phasesList.push(listItemPhases[listItemPhases.length - 1]);
                }
                const firstChild = sentence.children[0];
                const phrase = firstChild?.type === Syntax.Str ? getFirstPhrase(firstChild) : "";
                if (phrase.length > 0 && phasesList.some((phases) => phases.includes(phrase))) {
                    // The sentence can start in the ignored nodes
                    if (!ignoreNodeManager.isIgnoredIndex(firstChild.range[0])) {
                        report(firstChild, new RuleError(`Don't repeat "${phrase}" in ${options.interval} phrases`));
                    }
                }
                phasesList.forEach((phases) => addUsedPhase(phases, phrase));
            });
        }
    };
};
