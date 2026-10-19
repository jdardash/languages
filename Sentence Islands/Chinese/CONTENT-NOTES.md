# Mandarin content notes

## How it was made

Register: everyday mainland Mandarin, simplified characters, Chinese punctuation.

`vocab.csv` follows the hermitdave FrequencyWords Chinese subtitle list (2018, `zh_cn_50k.txt`, CC BY-SA 4.0). Traditional-character entries were converted to simplified with OpenCC and their counts merged. Words were kept if they are HSK 1 to 3 (the HSK 2.0 list served only as a filter), or if they are frequent spoken words the filter list misses (142 of the 500: everyday words such as 说 and 他们, set phrases such as 不好意思 and 一下, and some HSK 4 words). Names, subtitle debris, profanity and crime-drama words were dropped. Subtitles write numbers as digits, so numbers and food words rank low; the sentences carry them.

Every sentence and example was written for this app. Pinyin was written by hand, then compared syllable by syllable with pypinyin (MIT); each difference was settled by hand.

## Pinyin

| Rule | Example |
| --- | --- |
| Tone marks, neutral tone unmarked | māma, xièxie |
| One word joined, words spaced | wǒ xiǎng qù chāoshì |
| Particles stand alone | chī le ma? |
| 不 is bú before a 4th tone | bú qù, bù hǎo |
| 一 is yí before a 4th tone, yì before others, yī alone or ordinal | yí ge, yìqǐ, dì yī cì |
| Third-tone sandhi not written | nǐ hǎo (said ní hǎo) |
| Apostrophe between vowel syllables | nǚ'ér, kě'ài |
| Lowercase except names | Zhōngguó |

## Check with a native speaker

1. Sentence 6: is 您怎么称呼 natural with a new acquaintance, or too stiff?
2. Sentence 8: do people under 50 still greet with 吃了吗?
3. Sentence 24: 我是做软件的 for "I work in software"?
4. Sentence 25: 爬山 or 徒步 for hiking?
5. Sentence 50: is 师傅 still how you address a taxi driver?
6. Sentence 56: 用微信支付, or 扫微信?
7. Sentence 101: 办理入住 at a hotel desk, or something shorter?
8. Sentence 115: does anyone young still answer a compliment with 哪里哪里?
9. Ranks 57, 151, 154: 这里, 那里, 哪里, or the northern 这儿, 那儿, 哪儿?
10. Ranks 141, 188: 一点 and 有点, or with 儿?
11. Rank 61: shéi or shuí?
12. Rank 78: 哦 as ò or ó?
13. Rank 112: is 嗯 for "mm-hm" really ǹg, or closer to en?
14. Rank 179: 喂 as wéi on the phone?
15. Rank 294: zhàopiàn or zhàopiānr?
16. Rank 305: does 咱们 sound northern to them?
17. Rank 313: zhǔyi or zhúyi?
18. Rank 340: is calling a shopkeeper 老板 normal?
19. Rank 452: 拜拜 as báibái or bàibài?
20. Neutral tones such as 知道 zhīdao (19), 味道 wèidao (387) and 照顾 zhàogù (298) vary by speaker; the zh-CN voices may say them with full tones.
