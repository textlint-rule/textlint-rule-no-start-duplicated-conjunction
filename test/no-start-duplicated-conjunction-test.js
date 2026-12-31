// LICENSE : MIT
"use strict";
import rule from "../src/no-start-duplicated-conjunction";
import TextLintTester from "textlint-tester";
import fs from "node:fs";

const tester = new TextLintTester();
tester.run("no-start-duplicated-conjunction", rule, {
    valid: [
        `
しかし、〜。
だが、〜。
つまり、〜。`,
        `
[import, a.js](a.js)
[import, b.js](b.js)`,

        `[import, binary-example.js](src/binary-example.js)

8進数はファイルのパーミッションを表現するのによく利用されています。

[import, octal-example.js](src/octal-example.js)
`,
        // ignore Image
        `
[![Build Status][travis-image]][travis-url]
[![DevDependency Status][daviddm-dev-image]][daviddm-dev-url]
[![License][license-image]][license-url]
`,
        // reset count on Header
        `
しかし、〜。

# Header

しかし、〜。
`,
        // reset count on HorizontalRule
        `
しかし、〜。

----

しかし、〜。
`,
        // Real Example
        {
            text: fs.readFileSync(__dirname + "/fixtures/ok.md", "utf-8")
        },
        {
            text: fs.readFileSync(__dirname + "/fixtures/example.txt", "utf-8"),
            ext: ".txt"
        },
        {
            text: `
この **A** です。
この **B** です。     
`
        },
        {
            text: `
また、Aです。
This is Sentence. // <= 2 sentence
This is Sentence.
また、Bです。     
`,
            options: {
                interval: 2
            }
        },
        // Sentences in different list items are not connected
        {
            text: `
- A zoom path is nested 10 levels or deeper.

    For example, A returns an error.

- There is no restriction of the number of paths.

    For example, B is allowed.
`
        },
        {
            text: `
- A is good. So, use A.
- B is great. So, use B.
`
        },
        // Items of different lists are not connected
        {
            text: `
- A
    - So, use A.
- B
    - So, use B.
`
        },
        // A list and the text around it are not connected
        {
            text: `
However, A is good.

- However, B is good.

However, C is good.
`
        },
        // allowList: true
        {
            text: `
- However, A is good.
- However, A is great.
`,
            options: { allowList: true }
        }
    ],
    invalid: [
        // The beginnings of list items
        {
            text: `
- However, A is good.
- However, A is great.
`,
            errors: [{ message: `Don't repeat "However" in 2 phrases`, line: 3, column: 3 }]
        },
        // Other sentences and nested lists do not count as the beginning of an item
        {
            text: `
- However, A is good. This is A. This is A.
    - A1
    - A2
- However, B is good.
`,
            errors: [{ message: `Don't repeat "However" in 2 phrases`, line: 5, column: 3 }]
        },
        // Sentences in the same list item
        {
            text: `
- However, A is good. However, A is great.
`,
            options: { allowList: true },
            errors: [{ message: `Don't repeat "However" in 2 phrases`, line: 2, column: 23 }]
        },
        {
            text: `
- However, A is good.

    However, A is great.
`,
            options: { allowList: true },
            errors: [{ message: `Don't repeat "However" in 2 phrases`, line: 4, column: 5 }]
        },
        // single match
        {
            text: `
But, A is A.
So, B is B.
But, Ais C.
`,
            errors: [
                {
                    message: `Don't repeat "But" in 2 phrases`,
                    line: 4,
                    column: 1
                }
            ]
        },
        {
            text: `
しかし、〜。
だが、〜。
しかし、〜。`,
            errors: [
                {
                    message: `Don't repeat "しかし" in 2 phrases`,
                    line: 4,
                    column: 1
                }
            ]
        },
        {
            text: `
しかし、〜。
しかし、〜。`,
            errors: [
                {
                    message: `Don't repeat "しかし" in 2 phrases`,
                    line: 3,
                    column: 1
                }
            ]
        },
        {
            text: `
- ルールは、contextを受け取る以外は本体の実装の詳細を知らなくて良い
- ルールは、設定値などがJavaScriptで表現でき、npmで共有できる作りになっている`,
            errors: [
                {
                    message: `Don't repeat "ルールは" in 2 phrases`,
                    line: 3,
                    column: 3
                }
            ]
        },

        {
            text: `また、[link](a.js)についてです。
また、[link](b.js)についです。`,
            errors: [
                {
                    message: `Don't repeat "また" in 2 phrases`,
                    line: 2,
                    column: 1
                }
            ]
        }
    ]
});
