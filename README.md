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
            "allowList": false // if it is true, allow list items to start with the same phrase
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

### List

The beginnings of the items in a list are compared with each other.

```markdown
- But, A is ~.
- But, B is ~.
```

This rule reports the second item.
If you want to allow it, set `"allowList": true`.

The other sentences are compared only in the same list item. This is no error:

```markdown
- A is ~. For example, ~.
- B is ~. For example, ~.
```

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
