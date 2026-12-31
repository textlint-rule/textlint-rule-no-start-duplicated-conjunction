# textlint-rule-no-start-duplicated-conjunction [![Actions Status: test](https://github.com/textlint-rule/textlint-rule-no-start-duplicated-conjunction/workflows/test/badge.svg)](https://github.com/textlint-rule/textlint-rule-no-start-duplicated-conjunction/actions?query=workflow%3A"test")

[textlint](https://github.com/textlint-rule/textlint "textlint") rule that check no start with duplicated conjunction.

## Installation

    npm install textlint-rule-no-start-duplicated-conjunction

## Usage

    npm install -g textlint textlint-rule-no-start-duplicated-conjunction
    textlint --rule no-start-duplicated-conjunction README.md
    
## Config

```json5
{
    "rules": {
        "no-start-duplicated-conjunction": {
            "interval" : 2, // interval of sentences
            "allowList": true // allow to repeat between list items
        }
    }
}
```

## Example

```
But, A is ~.
So, A is ~.
But, A is ~.
```
(interval<=2)

This rule report Error => "don't repeat "But" in 2 phrases"

### `allowList`

By default, each list item is checked separately, and this is no error.

```markdown
- For example, A is ~.
- For example, B is ~.
```

Sentences in the same list item are still compared.

With `"allowList": false`, this rule also compares sentences in different list items, and reports the above.

### Exception

Ignore following link nodes:


```markdown
[import, a.js](a.js)
[import, b.js](b.js)
```

No error


## Tests

    pnpm install
    pnpm test

## Contributing

1. Fork it!
2. Create your feature branch: `git checkout -b my-new-feature`
3. Commit your changes: `git commit -am 'Add some feature'`
4. Push to the branch: `git push origin my-new-feature`
5. Submit a pull request :D

## License

MIT

## Reference

- [[022388]文頭の接続詞の連続や、文末の表記の連続などをチェックする](http://support.justsystems.com/faq/1032/app/servlet/qadoc?QID=022388 "[022388]文頭の接続詞の連続や、文末の表記の連続などをチェックする")
