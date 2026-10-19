# Russian content notes

## How it was made

`vocab.csv` follows the hermitdave FrequencyWords Russian subtitle list (2018, `content/2018/ru/ru_50k.txt`, CC BY-SA 4.0). Forms were merged by lemma (pymorphy3 plus hand fixes) and ranked by combined count; pronoun cases sit under the nominative. Verbs show their commonest form, infinitive in the gloss. Names, Latin tokens, debris, dubbing words (мистер, сэр), crime-drama words, profanity and religious words were skipped.

All sentences and examples are original, not copied. Register is spoken Moscow Russian: вы to strangers, ты only in small-talk (111 to 120). Stress is marked in `roman` only.

## Romanization

| Letters | Roman |
| --- | --- |
| ж х ц ч ш щ | zh kh ts ch sh shch |
| ы й, ь | y, ' |
| я ю ё | ya yu yo (o after ж ч ш щ) |
| е | ye at word start or after a vowel |
| stress | acute accent, none on one syllable |

Sound rules: unstressed o sounds like a (khoroshó is "kharashó"), г in -ого, -его and сегодня is v, что is "shto".

## Speaker gender

Masculine, like the Spanish deck. Feminine: 22 студентка, 48 заблудилась, 74 свободна, 81 устала, 82 рада, 98 занята, 119 Рада была.

## Check with a native speaker

1. Sentence 18: говорить or общаться с вами?
2. Sentence 19: is поправляйте меня natural?
3. Sentence 23: изучаю информатику, or учусь на программиста?
4. Sentence 34: можно меню, or принесите меню?
5. Sentence 47: is потом на углу направо clear?
6. Sentence 73: пойдём, or пойдёмте with вы?
7. Sentence 80: в Телеграм, в Телеграме, or в телегу?
8. Sentence 96: из дома, or удалённо?
9. Sentence 99: is как вы к этому пришли natural?
10. Sentence 104: забронирован номер, or у меня бронь?
11. Sentence 108: how is вайфай spelled, and does the voice read it?
12. Sentence 111: is как ты? too abrupt?
13. Rank 38: есть merges "there is" and "to eat", inflating its rank.
14. Rank 83: is пошли heard mainly as "let's go"?
15. Ranks 28, 47, 60: does splitting все, весь, всё help?
16. Rank 129: is пожалуйста "pazhálsta" in speech?
17. Rank 261: стой as the headword for стоять?
18. Rank 317: права (license) stressed pravá?
19. Rank 356: is счастливый said "shchislívy"?
20. Rank 498: окей or ок in writing?
